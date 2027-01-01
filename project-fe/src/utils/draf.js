import { storage } from './storage';

const UMUR_MAKS = 30 * 864e5;
const kunciBerkas = (id) => `${id}-berkas`;

// IndexedDB, bukan localStorage, karena berkas desain bisa 10 MB.
async function pakai(mode, kerja) {
  const db = await new Promise((ok, gagal) => {
    const minta = indexedDB.open('ristrich', 1);
    minta.onupgradeneeded = () => minta.result.createObjectStore('draf');
    minta.onsuccess = () => ok(minta.result);
    minta.onerror = () => gagal(minta.error);
  });
  try {
    return await new Promise((ok, gagal) => {
      const transaksi = db.transaction('draf', mode);
      const hasil = kerja(transaksi.objectStore('draf'));
      transaksi.oncomplete = () => ok(hasil);
      transaksi.onabort = () => gagal(transaksi.error);
    });
  } finally {
    db.close();
  }
}

/** `berkas`: File mengganti, null menghapus, undefined membiarkan yang tersimpan. */
export async function simpanDraf(id, isi, berkas) {
  // Formulir yang ditutup karena keluar akun tidak boleh menulis ulang draf yang baru dihapus.
  if (!storage.getToken()) return;
  await pakai('readwrite', (toko) => {
    toko.put({ ...isi, waktu: Date.now() }, id);
    if (berkas) toko.put(berkas, kunciBerkas(id));
    else if (berkas === null) toko.delete(kunciBerkas(id));
  });
}

export async function hapusDraf(id) {
  await pakai('readwrite', (toko) => {
    toko.delete(id);
    toko.delete(kunciBerkas(id));
  }).catch(() => {});
}

/** Draf yang gagal dibaca dianggap tidak ada supaya formulir tetap terbuka. */
export async function ambilDraf(id) {
  try {
    const [isi, berkas] = await pakai('readonly', (toko) => [toko.get(id), toko.get(kunciBerkas(id))]);
    if (!isi.result) return null;
    if (Date.now() - isi.result.waktu > UMUR_MAKS) {
      await hapusDraf(id);
      return null;
    }
    return { ...isi.result, berkas: berkas.result || null };
  } catch {
    return null;
  }
}
