import { Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import Kata from '../components/atoms/Kata';
import { IkonJam, IkonLokasi, IkonSurat, IkonWhatsApp } from '../components/atoms/ikon';
import DenahWorkshop from '../components/organisms/DenahWorkshop';
import GulunganPembuka from '../components/organisms/GulunganPembuka';
import KapasitasBulanan from '../components/organisms/KapasitasBulanan';
import PeriksaMutu from '../components/organisms/PeriksaMutu';
import { ALAMAT_WORKSHOP, EMAIL, WA_NOMOR, waLink } from '../constants/kontak';
import Button from '../components/atoms/Button';

const JUDUL = 'kata-gulir font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]';
const WADAH = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const KUNJUNGAN = waLink('Halo CV Ristrich Garment, saya ingin berkunjung ke workshop');

const KONTAK = [
  { Ikon: IkonLokasi, isi: ALAMAT_WORKSHOP },
  { Ikon: IkonJam, isi: 'Senin sampai Sabtu, 08.00–17.00 WIB' },
  { Ikon: IkonWhatsApp, isi: `+${WA_NOMOR}`, ke: KUNJUNGAN },
  { Ikon: IkonSurat, isi: EMAIL, ke: `mailto:${EMAIL}` },
];

export default function ProfilPage() {
  return (
    <MainLayout activePage="/profil" fullWidth>
      <GulunganPembuka kunjungan={KUNJUNGAN} />

      <DenahWorkshop />

      <section aria-labelledby="mutu-judul" className="overflow-clip bg-slate-950 pt-20 text-white lg:pt-28">
        <div className={`${WADAH} pb-10 lg:pb-14`}><h2 id="mutu-judul" className={JUDUL}><Kata>Tiga kali diperiksa sebelum dikirim</Kata></h2></div>
        <PeriksaMutu />
      </section>

      <section aria-labelledby="kapasitas-judul" className="overflow-clip bg-white py-20 text-slate-950 lg:py-28">
        <div className={WADAH}>
          <h2 id="kapasitas-judul" className={JUDUL}><Kata>Yang bisa kami jahit dalam sebulan</Kata></h2>
        </div>
        <KapasitasBulanan />
      </section>

      <section aria-labelledby="kunjungan-judul" className="-mb-24 overflow-clip bg-amber-500 text-slate-950">
        <div className="penutup penutup-potong grid">
          <div className="penutup-teks self-center py-16 lg:py-24">
            <h2 id="kunjungan-judul" className={JUDUL}><Kata>Datang dan lihat sendiri</Kata></h2>
            <p className="muncul mt-4 max-w-lg text-base leading-relaxed lg:text-lg">
              Lihat contoh kain, mesin, dan cara kerja kami sebelum memesan banyak.
            </p>
            <ul className="muncul mt-6 space-y-1">
              {KONTAK.map(({ Ikon, isi, ke }) => (
                <li key={isi} className="flex min-h-11 items-center gap-3 text-base font-semibold">
                  <Ikon sx={{ fontSize: 22 }} aria-hidden="true" />
                  {ke ? <a href={ke} className="inline-flex min-h-11 items-center underline decoration-2 underline-offset-4 hover:decoration-white">{isi}</a> : isi}
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Button as="a" href={KUNJUNGAN} target="_blank" rel="noopener noreferrer" variant="primary" size="lg">Atur kunjungan</Button>
              <Link to="/pesan" className="inline-flex min-h-11 items-center text-base font-semibold underline decoration-2 underline-offset-4 hover:decoration-white">Langsung pesan</Link>
            </div>
          </div>
          <div className="penutup-foto h-56 overflow-clip md:h-auto">
            <img src="/foto/hero-1800.webp" srcSet="/foto/hero-900.webp 900w, /foto/hero-1800.webp 1800w" sizes="(min-width: 768px) 42vw, 100vw" alt="Gunting penjahit di antara pola karton" loading="lazy" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
