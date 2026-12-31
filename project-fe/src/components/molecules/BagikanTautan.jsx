import { useEffect, useState } from 'react';
import Button from '../atoms/Button';
import { IkonBagikan, IkonCek } from '../atoms/ikon';
import { API_BASE_URL } from '../../services/api';

/**
 * Tautannya lewat server, karena aplikasi chat membaca foto dan judul dari HTML tanpa menjalankan JavaScript.
 * Orang yang membukanya langsung diteruskan ke halaman aslinya.
 */
export default function BagikanTautan({ jenis, id, judul, className }) {
  const [status, setStatus] = useState('');
  const url = `${API_BASE_URL.replace(/\/api\/?$/, '')}/bagikan/${jenis}/${id}`;

  useEffect(() => {
    if (status !== 'tersalin') return undefined;
    const waktu = setTimeout(() => setStatus(''), 2500);
    return () => clearTimeout(waktu);
  }, [status]);

  const bagikan = async () => {
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        await navigator.share({ title: judul, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setStatus('tersalin');
    } catch (err) {
      if (err.name !== 'AbortError') setStatus('gagal');
    }
  };

  return (
    <div className={className} aria-live="polite">
      <Button variant="ghost" onClick={bagikan}>
        {status === 'tersalin' ? <><IkonCek className="tombol-cek" /> Tautan tersalin</> : <><IkonBagikan /> Bagikan</>}
      </Button>
      {status === 'gagal' && (
        <p className="mt-2 text-sm text-slate-600">Salin tautan ini: <span className="select-all break-all font-semibold text-slate-900">{url}</span></p>
      )}
    </div>
  );
}
