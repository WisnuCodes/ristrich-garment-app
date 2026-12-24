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
    const { muat, segarkanChat, kosongkan } = useKabarStore.getState();
    const muatSemua = () => {
      muat();
      segarkanChat();
    };
    const koneksi = echo.connector.pusher.connection;
    const kanal = `pengguna.${id}`;

    const catatSambungan = () => {
      const tersambung = koneksi.state === 'connected';
      if (tersambung && !useKabarStore.getState().tersambung) muatSemua();
      useKabarStore.setState({ tersambung });
    };
    const saatTampil = () => document.visibilityState === 'visible' && muatSemua();

    muat();
    useKabarStore.setState({ tersambung: koneksi.state === 'connected' });
    echo.private(kanal).listen('.KabarPribadi', ({ jenis }) => {
      muat();
      if (jenis === 'chat') segarkanChat();
    });
    koneksi.bind('state_change', catatSambungan);
    document.addEventListener('visibilitychange', saatTampil);
    const cadangan = setInterval(() => {
      if (koneksi.state !== 'connected') saatTampil();
    }, JEDA_CADANGAN);

    return () => {
      clearInterval(cadangan);
      document.removeEventListener('visibilitychange', saatTampil);
      koneksi.unbind('state_change', catatSambungan);
      echo.leave(kanal);
      kosongkan();
    };
  }, [id]);
}
