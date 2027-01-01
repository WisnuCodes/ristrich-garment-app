import { create } from 'zustand';
import api from '../services/api';

const KOSONG = { notifikasi: null, gagalMuat: false, sekilas: [], belumDibaca: 0, chatBelumDibaca: 0, chatTerbuka: false, draf: {}, ruang: {} };
const baca = ({ data }) => ({
  notifikasi: data.notifikasi,
  gagalMuat: false,
  belumDibaca: data.belum_dibaca,
  chatBelumDibaca: data.chat_belum_dibaca,
});

let nomorSekilas = 0;
const tambahSekilas = (lama, baru) => [...lama, ...baru.map((k) => ({ ...k, kunci: ++nomorSekilas }))].slice(-3);

/** Kabar yang belum ada di muatan sebelumnya. Muatan pertama tidak dihitung baru. */
function kabarBaru(s, isi) {
  if (!s.notifikasi) return [];
  const lama = new Set(s.notifikasi.map((n) => n.id));
  const baru = isi.notifikasi.filter((n) => !n.dibaca && !lama.has(n.id)).reverse();
  const chatTampak = s.chatTerbuka || window.location.pathname === '/admin/chat';
  if (isi.chatBelumDibaca <= s.chatBelumDibaca || chatTampak) return baru;
  return [...baru, { chat: isi.chatBelumDibaca }];
}

export const useKabarStore = create((set) => ({
  ...KOSONG,
  tersambung: false,
  /** Lawan bicara di percakapan yang sedang terbuka sedang mengetik. */
  mengetik: false,
  /** Naik satu setiap kali percakapan yang terbuka perlu mengambil pesan baru. */
  tikChat: 0,
  /** Naik satu setiap kali stok, pesanan, atau klaim berubah, supaya halaman admin mengambil data terbaru. */
  tikData: 0,
  /** Percakapan yang sudah dimuat, per alamat API, supaya langsung tampil saat dibuka lagi. */
  ruang: {},

  muat: async () => {
    try {
      const isi = baca(await api.get('/kabar'));
      set((s) => ({ ...isi, sekilas: tambahSekilas(s.sekilas.filter((k) => !k.chat || isi.chatBelumDibaca), kabarBaru(s, isi)) }));
    } catch {
      // Lonceng tetap menampilkan isi terakhir; pembaruan berikutnya mencoba lagi.
      set({ gagalMuat: true });
    }
  },

  tandaiDibaca: async (id) => {
    try {
      set(baca(await api.post('/kabar/dibaca', { id })));
    } catch {
      // Sama seperti muat().
    }
  },

  buangSekilas: (kunci) => set((s) => ({ sekilas: s.sekilas.filter((k) => k.kunci !== kunci) })),

  segarkanChat: () => set((s) => ({ tikChat: s.tikChat + 1 })),

  segarkanData: () => set((s) => ({ tikData: s.tikData + 1 })),

  tulisDraf: (alamat, isi) => set((s) => ({ draf: { ...s.draf, [alamat]: isi } })),

  bukaChat: (isi) => set((s) => ({
    chatTerbuka: true,
    draf: isi && !s.draf['/chat'] ? { ...s.draf, '/chat': isi } : s.draf,
  })),

  tutupChat: () => set({ chatTerbuka: false }),

  kosongkan: () => set(KOSONG),
}));

/** Kartu singkat di sudut layar untuk hasil tindakan pengguna. */
export const beriTahu = (judul, galat = false) => useKabarStore.setState((s) => ({ sekilas: tambahSekilas(s.sekilas, [{ judul, galat, hasil: true }]) }));
