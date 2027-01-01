import { useLayoutEffect, useRef } from 'react';
import { formatNumber } from '../../utils/formatters';

/** Penyaring bertab. Jahitan kuning bergeser ke tab yang dipilih. Tab: { nilai, nama, jumlah, perlu }. */
export default function TabSaring({ label, tab, aktif, onPilih }) {
  const daftar = useRef(null);

  useLayoutEffect(() => {
    const el = daftar.current;
    const letakkan = () => {
      const pilihan = el.querySelector('[aria-pressed="true"]');
      if (!pilihan) return;
      el.style.setProperty('--kiri', `${pilihan.offsetLeft}px`);
      el.style.setProperty('--lebar', `${pilihan.offsetWidth}px`);
    };
    letakkan();
    const pilihan = el.querySelector('[aria-pressed="true"]');
    if (pilihan) el.scrollLeft = pilihan.offsetLeft - (el.clientWidth - pilihan.offsetWidth) / 2;
    const amati = new ResizeObserver(letakkan);
    el.querySelectorAll('button').forEach((anak) => amati.observe(anak));
    return () => amati.disconnect();
  }, [aktif]);

  return (
    <div ref={daftar} role="group" aria-label={label} className="tab-status">
      {tab.map(({ nilai, nama, jumlah, perlu }) => (
        <button key={nilai} type="button" aria-pressed={aktif === nilai} onClick={() => onPilih(nilai)}>
          {nama}
          {jumlah != null && <span data-nol={!jumlah || undefined} data-perlu={(perlu && jumlah > 0) || undefined}>{formatNumber(jumlah)}</span>}
        </button>
      ))}
      <i aria-hidden="true" />
    </div>
  );
}
