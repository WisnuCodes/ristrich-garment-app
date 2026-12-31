import { useLayoutEffect, useRef } from 'react';
import { formatRupiah } from '../../constants/orderOptions';

const LAMA = 420;

/** Angka berjalan dari nilai lama ke nilai baru. Pembaca layar hanya menerima nilai akhirnya. */
export default function RupiahBergerak({ nilai }) {
  const teks = useRef(null);
  const kini = useRef(nilai);

  useLayoutEffect(() => {
    const awal = kini.current;
    const tulis = (n) => {
      kini.current = n;
      teks.current.textContent = formatRupiah(Math.round(n));
    };
    if (awal === nilai || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      tulis(nilai);
      return undefined;
    }
    const mulai = performance.now();
    let bingkai = requestAnimationFrame(function langkah(waktu) {
      const t = Math.min(1, Math.max(0, waktu - mulai) / LAMA);
      tulis(awal + (nilai - awal) * (1 - (1 - t) ** 4));
      if (t < 1) bingkai = requestAnimationFrame(langkah);
    });
    return () => cancelAnimationFrame(bingkai);
  }, [nilai]);

  return (
    <>
      <span ref={teks} aria-hidden="true" />
      <span className="sr-only">{formatRupiah(nilai)}</span>
    </>
  );
}
