import { useCallback, useEffect, useRef } from 'react';
import echo from '../services/echo';
import { useAuthStore } from '../stores/authStore';
import { useKabarStore } from '../stores/kabarStore';

const JEDA_KIRIM = 2000;
const LAMA_TAMPIL = 4000;

/**
 * Tanda "sedang mengetik" antarbrowser lewat kanal percakapan, tanpa request ke API.
 * Mengembalikan fungsi yang dipanggil setiap isi kotak tulis berubah.
 */
export function useMengetik(alamat, admin) {
  const idSaya = useAuthStore((s) => s.user?.id);
  const kanal = `chat.${admin ? alamat.split('/').pop() : idSaya}`;
  const kirimAkhir = useRef(0);

  useEffect(() => {
    let hilang;
    const atur = (mengetik) => useKabarStore.setState({ mengetik });
    echo.private(kanal).listenForWhisper('mengetik', ({ dari_admin: dariAdmin }) => {
      if (dariAdmin === admin) return;
      clearTimeout(hilang);
      atur(true);
      hilang = setTimeout(() => atur(false), LAMA_TAMPIL);
    });
    return () => {
      clearTimeout(hilang);
      atur(false);
      echo.leave(kanal);
    };
  }, [kanal, admin]);

  return useCallback((isi) => {
    if (!isi.trim()) {
      kirimAkhir.current = 0;
      return;
    }
    if (Date.now() - kirimAkhir.current < JEDA_KIRIM) return;
    kirimAkhir.current = Date.now();
    echo.private(kanal).whisper('mengetik', { dari_admin: admin });
  }, [kanal, admin]);
}
