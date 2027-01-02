import { useEffect, useState } from 'react';
import './logo.css';

const sudahDijahit = () => { try { return Boolean(sessionStorage.getItem('logo')); } catch { return true; } };

/**
 * Tanda merek: huruf R yang kakinya jarum jahit. Sekali per kunjungan jarumnya menjahit huruf itu dulu; memuat ulang halaman tidak mengulangnya.
 * Gambar yang sama ada di public/logo.svg dan project-be/resources/images.
 */
export default function Logo({ className = 'h-10 w-10' }) {
  const [dijahit, setDijahit] = useState(() => !sudahDijahit());
  useEffect(() => { try { sessionStorage.setItem('logo', '1'); } catch { /* penyimpanan diblokir */ } }, []);

  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={`logo shrink-0 ${className}`} data-dijahit={dijahit || undefined}>
      <rect width="48" height="48" fill="#f59e0b" />
      <path className="logo-benang" pathLength="1" d="M13.5 40.5V11h12a8 8 0 0 1 0 16" />
      <g className="logo-jarum" onAnimationEnd={() => setDijahit(false)}>
        <path d="M20.09 27.44A3.8 3.8 0 0 1 25.91 22.56C30.41 27.92 33.59 33.73 36.82 41.47C29.76 36.95 24.59 32.8 20.09 27.44Z" />
        <path className="logo-lubang" d="M23 25L26.09 28.68" />
      </g>
    </svg>
  );
}
