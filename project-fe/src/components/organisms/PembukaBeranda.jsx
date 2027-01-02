import { Link, useNavigate } from 'react-router-dom';
import SearchResiInput from '../molecules/SearchResiInput';
import TambalanJumlah from '../molecules/TambalanJumlah';
import Tenunan from '../molecules/Tenunan';
import { useGulir } from '../../hooks/useGulir';
import { formatRupiah } from '../../constants/orderOptions';
import Button from '../atoms/Button';

const NAVY = '#1e3a5f';

/**
 * Kain selebar layar yang sudah digunting separuh jalan di atas foto meja potong. Judul ada di belahan atas, tombolnya di belahan bawah.
 * Di layar lebar, scroll memisahkan kedua belahan sampai fotonya terbuka penuh.
 */
export default function PembukaBeranda({ minimal, termurah, hari, pesan }) {
  const navigate = useNavigate();
  const gulir = useGulir('(min-width: 1024px) and (min-height: 42rem)');
  const sampel = <>Pesanan 100 pcs ke atas dapat 1 sampel jadi untuk Anda setujui sebelum kain dipotong.</>;

  const fokus = (e) => {
    if (gulir && window.scrollY > 0 && e.target.matches(':focus-visible')) window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <div className="robek" data-gulir={gulir || undefined}>
      <section aria-labelledby="hero-title" className="robek-panggung bg-slate-950 text-white">
        <div className="robek-meja">
          <div className="robek-atas">
            <div aria-hidden="true" className="robek-lembar">
              <Tenunan anyaman="drill" warna={NAVY} />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="robek-jahitan"><path d="M42.4 48.2 100 1.9" /></svg>
            </div>
            <h1 id="hero-title" className="robek-teks font-display font-bold leading-[1.08] tracking-tight">
              <span className="hero-rise block">Seragam satu tim,</span>{' '}
              <span className="hero-rise block whitespace-nowrap [--i:1]">mulai <TambalanJumlah jumlah={minimal} /></span>
            </h1>
          </div>

          <div onFocus={fokus} className="robek-bawah">
            <div aria-hidden="true" className="robek-lembar">
              <Tenunan anyaman="drill" warna={NAVY} />
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="robek-jahitan"><path d="M42.4 51.8 100 98.1" /></svg>
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="robek-kapur"><path d="M0 50.3H43" /></svg>
            </div>
            <div className="robek-teks">
              <p className="hero-rise max-w-[30rem] text-base leading-relaxed [--i:2] lg:text-lg">
                Kemeja dinas, polo, jaket, rompi, kaos, dan jersey dengan logo Anda. Dijahit di workshop kami di Cimahi, sekitar {hari} hari kerja.
              </p>
              <div className="hero-rise mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 [--i:3]">
                <Button as={Link} to={pesan} variant="accent" size="lg">Mulai pesan</Button>
                <a href="#estimasi" className="inline-flex min-h-11 items-center text-base font-semibold underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-white">
                  {termurah ? `Hitung harga, mulai ${formatRupiah(termurah)}` : 'Hitung harga'}
                </a>
              </div>
              {!gulir && <p className="hero-rise mt-4 max-w-[30rem] text-base leading-relaxed text-slate-200 [--i:4]">{sampel}</p>}
            </div>
          </div>

          <div className="robek-foto">
            <img src="/foto/hero-1800.webp" srcSet="/foto/hero-900.webp 900w, /foto/hero-1800.webp 1800w" sizes="100vw"
              width="1800" height="1200" fetchpriority="high" alt="Gunting penjahit di antara pola karton dan penggaris kayu" />
            {gulir && <p className="robek-pesan font-display text-2xl font-bold leading-snug tracking-tight">{sampel}</p>}
          </div>
        </div>

        <div className="hero-lacak py-5">
          <div className="mx-auto grid max-w-7xl items-center gap-x-10 gap-y-3 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
            <div className="lg:col-span-5">
              <h2 className="font-display text-xl font-bold tracking-tight">Sudah pesan? Lacak di sini</h2>
              <p className="mt-0.5 text-base text-slate-300">Lihat tahap jahit dan posisi paketnya.</p>
            </div>
            <div className="lg:col-span-7">
              <label htmlFor="hero-resi" className="sr-only">Nomor resi pesanan</label>
              <SearchResiInput inputId="hero-resi" onSearch={(resi) => navigate(`/lacak?resi=${encodeURIComponent(resi)}`)} placeholder="Nomor resi, contoh RG-2026-8812" banner />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
