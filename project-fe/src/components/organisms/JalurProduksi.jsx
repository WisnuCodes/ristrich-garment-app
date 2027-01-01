import { useEffect, useRef, useState } from 'react';
import { AdeganTahap } from '../molecules/AdeganLacak';
import { IkonJarum } from '../atoms/ikon';
import Kancing from '../atoms/Kancing';
import { formatTanggal } from '../../utils/formatters';

/** Lima tahap digambar sebagai satu ruang kerja panjang. Jarum memasang kancing sampai tahap `langkah`, dan lampu tiap tahap yang dilewati menyala. */
export default function JalurProduksi({ tahap, langkah, hasil = false, mencari = false, kategori, warna, children }) {
  const [jeda, setJeda] = useState(false);
  // Saat status naik selagi halaman terbuka, jarum melanjutkan dari kancing terakhir, tidak mengulang dari kiri.
  const [gerak, setGerak] = useState({ langkah, dari: 0 });
  if (gerak.langkah !== langkah) setGerak({ langkah, dari: gerak.langkah > 0 && gerak.langkah < langkah ? gerak.langkah - 0.5 : 0 });
  const jalur = useRef(null);

  // Di layar sempit jalurnya digeser, jadi tahap yang sedang berjalan dibawa ke tengah.
  useEffect(() => {
    const el = jalur.current;
    if (el.scrollWidth <= el.clientWidth) return;
    const kini = hasil && langkah > 0 ? el.children[langkah - 1] : null;
    el.scrollTo({
      left: kini ? kini.offsetLeft - (el.clientWidth - kini.offsetWidth) / 2 : 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, [langkah, hasil]);

  return (
    <div data-jeda={jeda} data-mencari={mencari || undefined} className="relative bg-white">
      <ol ref={jalur} className="jalur" style={{ '--ujung': Math.max(0, langkah - 0.5), '--dari': gerak.dari }}>
        {tahap.map((t, i) => {
          const nyala = i < langkah;
          const kini = hasil && i === langkah - 1;
          const tanggal = formatTanggal(t.tanggal, { day: 'numeric', month: 'short', year: 'numeric' });
          const terakhir = i === tahap.length - 1;
          return (
            <li key={t.label} data-nyala={nyala || undefined} data-kini={kini || undefined} data-ujung={i === langkah - 1 || undefined} aria-current={kini ? 'step' : undefined} className="jalur-tahap" style={{ '--i': i }}>
              <div className="relative">
                <AdeganTahap tahap={t.label} />
                <div className="jalur-warna"><AdeganTahap tahap={t.label} tercapai aktif={kini} kategori={kategori} warna={warna} /></div>
              </div>
              <div className="jalur-teks">
                <Kancing terpasang={nyala} />
                <div className="jalur-nama">
                <h3 className="font-display text-lg font-bold leading-snug tracking-tight">{t.label}</h3>
                {hasil && nyala && (
                  <p className="mt-1 text-sm font-semibold tabular-nums">
                    {kini && !terakhir ? `Sedang dikerjakan${tanggal ? ` sejak ${tanggal}` : ''}` : tanggal || 'Tanggal belum dicatat'}
                  </p>
                )}
                <p className="mt-2 text-sm leading-relaxed">{t.description}</p>
                </div>
              </div>
            </li>
          );
        })}
        {/* Kunci baru tiap pencarian, supaya jarum mulai lagi dari kiri bersama warnanya. */}
        <li key={mencari ? 'mencari' : 'jarum'} aria-hidden="true" role="presentation" className="jalur-jarum"><IkonJarum sx={{ fontSize: 34 }} /></li>
      </ol>
      {langkah > 0 && (
        <button type="button" onClick={() => setJeda(!jeda)} aria-label={jeda ? 'Putar animasi' : 'Jeda animasi'} className="absolute right-3 top-3 min-h-11 min-w-11 rounded-lg border border-slate-400 bg-white px-3 text-sm font-semibold text-slate-950 hover:bg-slate-200 motion-reduce:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
          {jeda ? 'Putar' : 'Jeda'}
        </button>
      )}
      {children}
    </div>
  );
}
