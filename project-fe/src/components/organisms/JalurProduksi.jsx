import { useEffect, useRef, useState } from 'react';
import { AdeganTahap } from '../molecules/AdeganLacak';
import { IkonJarum } from '../atoms/ikon';
import Kancing from '../atoms/Kancing';
import { formatTanggal } from '../../utils/formatters';

/** Bagian gulungan saat jarum sampai di kancing terakhir. Angkanya sama dengan --sampai di .jalur-gulir. */
const SAMPAI = 0.92;

/**
 * Lima tahap digambar sebagai satu ruang kerja panjang. Jarum memasang kancing sampai tahap `langkah`, dan lampu tiap tahap yang dilewati menyala.
 * Dengan `gulir`, ruang kerjanya lebih lebar dari layar dan jarumnya berjalan mengikuti scroll.
 */
export default function JalurProduksi({ tahap, langkah: langkahPesanan, hasil = false, mencari = false, gulir = false, kategori, warna, children }) {
  const bagian = useRef(null);
  const [lewat, setLewat] = useState(1);
  const langkah = gulir ? lewat : langkahPesanan;
  const [jeda, setJeda] = useState(false);
  // Saat status naik selagi halaman terbuka, jarum melanjutkan dari kancing terakhir, tidak mengulang dari kiri.
  const [gerak, setGerak] = useState({ langkah, dari: 0 });
  if (gerak.langkah !== langkah) setGerak({ langkah, dari: gerak.langkah > 0 && gerak.langkah < langkah ? gerak.langkah - 0.5 : 0 });
  const jalur = useRef(null);

  useEffect(() => {
    if (!gulir) return undefined;
    const hitung = () => {
      const { top, height } = bagian.current.getBoundingClientRect();
      const maju = Math.min(1, Math.max(0, -top / (height - window.innerHeight) / SAMPAI));
      setLewat(Math.floor(maju * (tahap.length - 1) + 1.02));
    };
    hitung();
    window.addEventListener('scroll', hitung, { passive: true });
    window.addEventListener('resize', hitung);
    return () => {
      window.removeEventListener('scroll', hitung);
      window.removeEventListener('resize', hitung);
    };
  }, [gulir, tahap.length]);

  // Di layar sempit jalurnya digeser, jadi tahap yang sedang berjalan dibawa ke tengah.
  useEffect(() => {
    const el = jalur.current;
    if (gulir || el.scrollWidth <= el.clientWidth) return;
    const kini = hasil && langkah > 0 ? el.children[langkah - 1] : null;
    el.scrollTo({
      left: kini ? kini.offsetLeft - (el.clientWidth - kini.offsetWidth) / 2 : 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, [langkah, hasil, gulir]);

  return (
    <div ref={bagian} data-jeda={jeda} data-mencari={mencari || undefined} className={gulir ? 'jalur-gulir' : 'relative bg-white'}>
      <div className={gulir ? 'jalur-panggung' : undefined}>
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
      </div>
      {children}
    </div>
  );
}
