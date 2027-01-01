import { useEffect, useState } from 'react';
import './galat.css';

/** Kabar saat internet terputus, dan sebentar setelah tersambung lagi. */
export default function StatusKoneksi() {
  const [keadaan, setKeadaan] = useState(() => (navigator.onLine ? null : 'putus'));

  useEffect(() => {
    const putus = () => setKeadaan('putus');
    const sambung = () => setKeadaan('sambung');
    window.addEventListener('offline', putus);
    window.addEventListener('online', sambung);
    return () => {
      window.removeEventListener('offline', putus);
      window.removeEventListener('online', sambung);
    };
  }, []);

  useEffect(() => {
    if (keadaan !== 'sambung') return undefined;
    const waktu = setTimeout(() => setKeadaan(null), 2800);
    return () => clearTimeout(waktu);
  }, [keadaan]);

  return (
    <div role="status">
      {keadaan && (
        <div className="koneksi" data-sambung={keadaan === 'sambung' || undefined}>
          <span aria-hidden="true" className="koneksi-benang" />
          {keadaan === 'putus' ? 'Internet terputus. Jangan tutup halaman ini sampai tersambung lagi.' : 'Internet tersambung lagi.'}
        </div>
      )}
    </div>
  );
}
