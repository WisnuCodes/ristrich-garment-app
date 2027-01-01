import { useCallback, useEffect, useRef, useState } from 'react';
import { hapusDraf, simpanDraf } from '../utils/draf';

/**
 * Menyimpan isian formulir ke browser setelah berubah. `id` kosong berarti tidak disimpan.
 * `dariDraf`: isian awalnya berasal dari draf, jadi langsung disimpan lagi.
 */
export function useSimpanDraf(id, isi, berkas, dariDraf) {
  const [status, setStatus] = useState(null);
  const teks = JSON.stringify(isi);
  const kini = useRef();
  kini.current = { id, isi, teks, berkas };
  const tersimpan = useRef(dariDraf ? {} : { teks, berkas });
  const selesai = useRef(false);

  const tulis = useCallback(() => {
    const k = kini.current;
    const lama = tersimpan.current;
    if (!k.id || selesai.current || (k.teks === lama.teks && k.berkas === lama.berkas)) return;
    tersimpan.current = { teks: k.teks, berkas: k.berkas };
    simpanDraf(k.id, k.isi, k.berkas === lama.berkas ? undefined : k.berkas)
      .then(() => setStatus({ waktu: Date.now() }))
      .catch(() => {
        tersimpan.current = {};
        setStatus({ gagal: true });
      });
  }, []);

  useEffect(() => {
    const tunda = setTimeout(tulis, 400);
    return () => clearTimeout(tunda);
  }, [id, teks, berkas, tulis]);

  useEffect(() => {
    const sembunyi = () => document.visibilityState === 'hidden' && tulis();
    window.addEventListener('pagehide', tulis);
    document.addEventListener('visibilitychange', sembunyi);
    return () => {
      window.removeEventListener('pagehide', tulis);
      document.removeEventListener('visibilitychange', sembunyi);
      tulis();
    };
  }, [tulis]);

  const hapus = useCallback(() => {
    selesai.current = true;
    return id ? hapusDraf(id) : undefined;
  }, [id]);

  return { status, hapus };
}
