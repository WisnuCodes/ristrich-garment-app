import { useEffect } from 'react';
import echo from '../services/echo';
import { useAuthStore } from '../stores/authStore';
import { useKabarStore } from '../stores/kabarStore';

const JEDA_CADANGAN = 15000;

/**
 * Menerima kabar lewat WebSocket. Selama sambungan putus, data diambil tiap
 * 15 detik supaya notifikasi tetap masuk. Dipasang sekali di App.
 */
export function useKabarLangsung() {
  const id = useAuthStore((s) => s.user?.id);

  useEffect(() => {
    if (!id) return undefined;
    const { muat, segarkanChat, segarkanData, kosongkan } = useKabarStore.getState();
    let pertama = true;
    const muatSemua = () => {
      muat();
      segarkanChat();
      if (!pertama) segarkanData();
      pertama = false;
    };
    const koneksi = echo.connector.pusher.connection;
    const kanal = `pengguna.${id}`;

    let sudahMuat = false;
    const catatSambungan = () => useKabarStore.setState({ tersambung: koneksi.state === 'connected' });
    const saatTampil = () => document.visibilityState === 'visible' && muatSemua();

    catatSambungan();
    // Dimuat setelah kanal siap, juga setiap kali tersambung lagi, supaya tidak ada kabar yang terlewat di antaranya.
    echo.private(kanal).subscribed(() => {
      sudahMuat = true;
      muatSemua();
    }).listen('.KabarPribadi', ({ jenis }) => {
      if (jenis === 'data') {
        segarkanData();
        return;
      }
      muat();
      if (jenis === 'chat') segarkanChat();
    });
    koneksi.bind('state_change', catatSambungan);
    document.addEventListener('visibilitychange', saatTampil);
    const muatTanpaKanal = setTimeout(() => !sudahMuat && muatSemua(), 2500);
    const cadangan = setInterval(() => {
      if (koneksi.state !== 'connected') saatTampil();
    }, JEDA_CADANGAN);

    return () => {
      clearTimeout(muatTanpaKanal);
      clearInterval(cadangan);
      document.removeEventListener('visibilitychange', saatTampil);
      koneksi.unbind('state_change', catatSambungan);
      echo.leave(kanal);
      kosongkan();
    };
  }, [id]);
}
