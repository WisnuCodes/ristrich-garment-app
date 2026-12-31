import { Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import Kata from '../components/atoms/Kata';
import { IkonJam, IkonLokasi, IkonSurat, IkonWhatsApp } from '../components/atoms/ikon';
import LabelJahit from '../components/molecules/LabelJahit';
import DenahWorkshop from '../components/organisms/DenahWorkshop';
import KapasitasBulanan from '../components/organisms/KapasitasBulanan';
import PeriksaMutu from '../components/organisms/PeriksaMutu';
import { ALAMAT_WORKSHOP, EMAIL, WA_NOMOR, waLink } from '../constants/kontak';
import { useTerlihat } from '../hooks/useTerlihat';

const JUDUL = 'muncul font-display text-3xl font-bold tracking-tight text-slate-950 lg:text-5xl lg:leading-[1.1]';
const TAUTAN = 'inline-flex min-h-11 items-center gap-2 text-base font-semibold text-slate-950 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-950';
const WADAH = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const BILAH = 8;
const KUNJUNGAN = waLink('Halo CV Ristrich Garment, saya ingin berkunjung ke workshop');

const KONTAK = [
  { Ikon: IkonLokasi, isi: ALAMAT_WORKSHOP },
  { Ikon: IkonJam, isi: 'Senin sampai Sabtu, 08.00–17.00 WIB' },
  { Ikon: IkonWhatsApp, isi: `+${WA_NOMOR}`, ke: KUNJUNGAN },
  { Ikon: IkonSurat, isi: EMAIL, ke: `mailto:${EMAIL}` },
];

export default function ProfilPage() {
  const [label, terjahit] = useTerlihat();

  return (
    <MainLayout activePage="/profil" fullWidth>
      <section aria-labelledby="profil-judul" className="profil-hero bg-white text-slate-950">
        <div className="profil-hero-teks">
          <h1 id="profil-judul" className="kata-muat font-display text-[clamp(2rem,8.6vw,3.75rem)] font-bold leading-[1.08] tracking-tight lg:text-[clamp(2.5rem,4vw,4rem)]"><Kata>Dari gulungan kain sampai siap kirim, di satu workshop</Kata></h1>
          <p className="hero-rise mt-6 max-w-lg text-base leading-relaxed text-slate-800 [--i:4] lg:text-lg">
            CV Ristrich Garment adalah konveksi seragam di Cimahi. Lebih dari 35 orang memotong, membordir, menyablon, dan menjahit pesanan Anda.
          </p>
          <div className="hero-rise mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 [--i:5]">
            <a href={KUNJUNGAN} target="_blank" rel="noopener noreferrer" className="tombol tombol-accent tombol-lg lg:px-8">Atur kunjungan</a>
            <a href="#workshop" className={TAUTAN}>Lihat isi workshop</a>
          </div>
        </div>
        <div className="profil-foto" role="img" aria-label="Deretan gulungan benang warna-warni di tiang kayu">
          {Array.from({ length: BILAH }, (_, i) => (
            <div key={i} style={{ '--b': i }}><img src="/foto/benang.webp" alt="" width="1100" height="900" /></div>
          ))}
        </div>
      </section>

      <section aria-labelledby="usaha-judul" className="overflow-clip bg-slate-100 py-20 lg:py-28">
        <div className={`${WADAH} grid items-center gap-12 lg:grid-cols-2 lg:gap-20`}>
          <div>
            <h2 id="usaha-judul" className={JUDUL}>Badan usaha yang bisa Anda periksa</h2>
            <p className="muncul mt-5 max-w-xl text-base leading-relaxed text-slate-800 lg:text-lg">
              Kami berbentuk CV, punya NIB dan NPWP, dan menerbitkan faktur pajak. Bagian pengadaan bisa memproses pesanan seperti pembelian resmi lainnya.
            </p>
            <p className="muncul mt-4 max-w-xl text-base leading-relaxed text-slate-800 lg:text-lg">
              Yang mengerjakan adalah ahli pola, operator bordir, dan penjahit dengan pengalaman lebih dari 10 tahun.
            </p>
          </div>
          <div ref={label} className="profil-label"><LabelJahit judul="Ristrich Garment" baris="CV · NIB · NPWP · Cimahi" terjahit={terjahit ? 1 : 0} /></div>
        </div>
      </section>

      <DenahWorkshop />

      <section aria-labelledby="mutu-judul" className="overflow-clip bg-white pt-20 text-slate-950 lg:pt-28">
        <div className={`${WADAH} pb-10 lg:pb-14`}><h2 id="mutu-judul" className={JUDUL}>Tiga kali diperiksa sebelum dikirim</h2></div>
        <PeriksaMutu />
      </section>

      <section aria-labelledby="kapasitas-judul" className="overflow-clip bg-white py-20 lg:py-28">
        <div className={WADAH}>
          <h2 id="kapasitas-judul" className={JUDUL}>Yang bisa kami jahit dalam sebulan</h2>
          <KapasitasBulanan />
        </div>
      </section>

      <section aria-labelledby="kunjungan-judul" className="-mb-24 overflow-clip bg-amber-500 text-slate-950">
        <div className="penutup grid">
          <div className="penutup-teks self-center py-16 lg:py-24">
            <h2 id="kunjungan-judul" className={JUDUL}>Datang dan lihat sendiri</h2>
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
              <a href={KUNJUNGAN} target="_blank" rel="noopener noreferrer" className="tombol tombol-primary tombol-lg lg:px-8">Atur kunjungan</a>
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
