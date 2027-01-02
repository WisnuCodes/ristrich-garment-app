import Kata from '../atoms/Kata';
import LabelJahit from '../molecules/LabelJahit';
import Tenunan from '../molecules/Tenunan';
import { useGulir } from '../../hooks/useGulir';
import { useTerlihat } from '../../hooks/useTerlihat';
import Button from '../atoms/Button';

/**
 * Pembuka halaman Tentang Kami. Gulungan kain terbuka sampai tengah layar, lalu scroll membukanya terus menutupi foto
 * dan keterangan badan usaha dijahit di atasnya. Tanpa scroll timeline, kedua bagiannya bersusun di kain yang sama.
 */
export default function GulunganPembuka({ kunjungan }) {
  const gulir = useGulir('(min-width: 1024px) and (min-height: 36rem)');
  const [titik, terjahit] = useTerlihat(0);

  return (
    <div className="gulung text-white" data-gulir={gulir || undefined}>
      <div className="gulung-panggung">
        <div aria-hidden="true" className="gulung-kain">
          <Tenunan anyaman="drill" warna="#7f1d1d" className="absolute inset-0 h-full w-full" />
          <span className="gulung-rol" />
        </div>

        <section aria-labelledby="profil-judul" className="gulung-hero">
          <img src="/foto/benang.webp" alt="Deretan gulungan benang warna-warni di tiang kayu" width="1100" height="900" fetchpriority="high" className="gulung-foto" />
          <div className="gulung-teks">
            <h1 id="profil-judul" className="kata-muat font-display text-[clamp(2rem,8.6vw,3.75rem)] font-bold leading-[1.08] tracking-tight lg:text-[clamp(2.5rem,4vw,4rem)]"><Kata>Dari gulungan kain sampai siap kirim, di satu workshop</Kata></h1>
            <p className="hero-rise mt-6 max-w-lg text-base leading-relaxed [--i:4] lg:text-lg">
              CV Ristrich Garment adalah konveksi seragam di Cimahi. Lebih dari 35 orang memotong, membordir, menyablon, dan menjahit pesanan Anda.
            </p>
            <div className="hero-rise mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 [--i:5]">
              <Button as="a" href={kunjungan} target="_blank" rel="noopener noreferrer" variant="accent" size="lg">Atur kunjungan</Button>
              <a href="#workshop" className="inline-flex min-h-11 items-center text-base font-semibold underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-white">Lihat isi workshop</a>
            </div>
          </div>
        </section>

        <section aria-labelledby="usaha-judul" className="gulung-usaha">
          <div>
            <h2 id="usaha-judul" className="kata-gulir font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]"><Kata>Badan usaha yang bisa Anda periksa</Kata></h2>
            <p className="muncul mt-5 max-w-xl text-base leading-relaxed lg:text-lg">
              Kami berbentuk CV, punya NIB dan NPWP, dan menerbitkan faktur pajak. Bagian pengadaan bisa memproses pesanan seperti pembelian resmi lainnya.
            </p>
            <p className="muncul mt-4 max-w-xl text-base leading-relaxed lg:text-lg">
              Yang mengerjakan adalah ahli pola, operator bordir, dan penjahit dengan pengalaman lebih dari 10 tahun.
            </p>
          </div>
          <div className="gulung-label"><LabelJahit judul="Ristrich Garment" baris="CV · NIB · NPWP · Cimahi" terjahit={terjahit ? 1 : 0} /></div>
        </section>
      </div>
      {/* Saat titik ini masuk layar, jahitan labelnya mulai. */}
      <span ref={titik} aria-hidden="true" className="gulung-titik" />
    </div>
  );
}
