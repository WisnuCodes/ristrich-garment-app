import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import SearchResiInput from '../components/molecules/SearchResiInput';
import { WARNA_JENIS } from '../components/molecules/Busana';
import BerkasPengadaan from '../components/organisms/BerkasPengadaan';
import KebutuhanSeragam from '../components/organisms/KebutuhanSeragam';
import KalkulatorHarga from '../components/organisms/KalkulatorHarga';
import Perakitan from '../components/organisms/Perakitan';
import PesananTerkirim from '../components/organisms/PesananTerkirim';
import UlasanBeranda from '../components/organisms/UlasanBeranda';
import { IkonSudutBawah, IkonWhatsApp, jenisProduk } from '../components/atoms/ikon';
import { formatRupiah } from '../constants/orderOptions';
import { waLink } from '../constants/kontak';
import { usePortofolio } from '../hooks/usePortofolio';
import { useProduk } from '../hooks/useProduk';

const JUDUL = 'muncul font-display text-3xl font-bold tracking-tight text-slate-950 lg:text-5xl lg:leading-[1.1]';
const TAUTAN = 'inline-flex min-h-11 items-center gap-2 text-base font-semibold text-slate-950 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-950';
const WADAH = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';

const FAQ_LIST = [
  {
    q: "Berapa batas minimal pemesanan (MOQ) seragam di CV Ristrich Garment?",
    a: "Minimal pemesanan standar adalah 24 pcs per desain untuk seragam kemeja, polo shirt, dan kaos. Untuk pemesanan partai besar (di atas 100 pcs), kami memberikan penawaran harga khusus pabrik serta gratis sampel fisik.",
  },
  {
    q: "Apakah bisa dibuatkan sampel fisik (sample approval) sebelum produksi massal?",
    a: "Ya, tentu. Untuk pesanan skala instansi atau perusahaan (100 pcs ke atas), kami membuatkan 1 pcs sampel fisik lengkap dengan bordir, sablon, dan fitting ukuran yang disepakati untuk ditinjau dan disetujui klien sebelum proses pemotongan kain massal dimulai.",
  },
  {
    q: "Bagaimana sistem pembayaran dan apakah mendukung faktur pajak instansi?",
    a: "Kami menerapkan sistem pembayaran bertahap: DP 50% saat kesepakatan PO/SPK dan sisa pelunasan 50% saat seluruh pakaian lolos uji Quality Control dan siap dikirim. CV Ristrich Garment berbadan hukum resmi dengan NIB dan NPWP aktif sehingga dapat menerbitkan Faktur Pajak PPN/PPh, SPK formal, serta kuitansi resmi pengadaan pemerintah atau BUMN.",
  },
  {
    q: "Bagaimana cara melacak perkembangan pengerjaan seragam saya?",
    a: 'Pesanan menunggu konfirmasi admin sebelum masuk produksi. Setiap formulir pemesanan yang masuk otomatis menerbitkan kode resi resmi (format RG-YYYY-XXXX). Anda cukup memasukkan kode resi tersebut pada kolom "Lacak Resi" kapan saja untuk memantau 5 tahapan kerja secara langsung: Pesanan Diterima, Antrean Produksi, Potong & Jahit, QC & Finishing, hingga Selesai.',
  },
  {
    q: "Bagaimana jika terdapat cacat jahit atau ketidaksesuaian ukuran saat seragam diterima?",
    a: "Kami memberikan Garansi Retur & Perbaikan Penuh (100% replacement/repair) jika ditemukan cacat jahitan, jahitan lepas, atau selisih ukuran di luar batas toleransi standar garmen yang telah disepakati. Ajukan klaimnya dari menu Pesanan Saya: buka Detail pesanan yang sudah selesai, lalu pilih Ajukan garansi. Foto atau video bukti wajib dilampirkan.",
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { items: portofolio } = usePortofolio();
  const { items, failed, refresh } = useProduk();
  const daftar = (items || []).filter((p) => p.harga_dasar);
  const [kategori, setKategori] = useState(null);

  // Produk baru dari admin yang jenisnya tidak dikenal tetap bisa dihitung, tetapi tidak punya gambar.
  const bergambar = daftar.filter((p) => jenisProduk(p.nama_layanan));
  const produk = daftar.find((p) => p.nama_layanan === kategori) || bergambar[0] || daftar[0];
  const tampil = bergambar.includes(produk) ? produk : bergambar[0];
  const jenis = tampil ? jenisProduk(tampil.nama_layanan) : 'kemeja';
  const warna = WARNA_JENIS[jenis] || 'Khaki';
  const pesan = kategori ? `/pesan?${new URLSearchParams({ kategori, warna })}` : '/pesan';
  const minimal = daftar.length ? Math.min(...daftar.map((p) => p.minimal_order || 24)) : 24;
  const termurah = daftar.length ? Math.min(...daftar.map((p) => p.harga_dasar)) : null;

  return (
    <MainLayout activePage="/" fullWidth>
      <section aria-labelledby="hero-title" className="hero bg-white text-slate-950">
        <div className="hero-teks flex flex-col justify-center py-10 lg:py-8">
          <h1 id="hero-title" className="font-display text-[clamp(1.8rem,9vw,3.75rem)] font-bold leading-[1.06] tracking-tight lg:text-[clamp(2.5rem,3.6vw,3.4rem)]">
            <span className="hero-rise block">Seragam satu tim,</span>{' '}
            <span className="hero-rise block whitespace-nowrap [--i:1]">
              mulai{' '}
              <span className="relative isolate inline-block">
                {minimal} pcs
                <svg aria-hidden="true" viewBox="0 0 300 24" fill="none" className="absolute left-0 top-[86%] -z-10 w-full overflow-visible">
                  <path className="hero-coret" pathLength="1" stroke="#f59e0b" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"
                    d="M4 11C82 4 196 2 296 6C214 8 118 12 52 19C122 15 192 14 252 17" />
                </svg>
              </span>
            </span>
          </h1>
          <p className="hero-rise mt-8 max-w-lg text-base leading-relaxed text-slate-800 [--i:2] lg:text-lg">
            Kemeja dinas, polo, jaket, rompi, kaos, dan jersey dengan logo Anda. Dijahit di workshop kami di Cimahi, sekitar {produk?.estimasi_hari || 14} hari kerja.
          </p>
          <div className="hero-rise mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 [--i:3]">
            <Link to={pesan} className="tombol tombol-accent tombol-lg lg:px-8">Mulai pesan</Link>
            <a href="#estimasi" className={TAUTAN}>{termurah ? `Hitung harga, mulai ${formatRupiah(termurah)}` : 'Hitung harga'}</a>
          </div>
          <p className="hero-rise mt-6 max-w-md text-base leading-relaxed text-slate-700 [--i:4]">
            Pesanan 100 pcs ke atas dapat 1 sampel jadi untuk Anda setujui sebelum kain dipotong.
          </p>
        </div>

        <div className="hero-foto h-64 overflow-clip bg-slate-200 sm:h-96 lg:h-auto">
          <img src="/foto/hero-1800.webp" srcSet="/foto/hero-900.webp 900w, /foto/hero-1800.webp 1800w" sizes="(min-width: 1024px) 60vw, 100vw"
            width="1800" height="1200" fetchpriority="high" alt="Gunting penjahit di antara pola karton dan penggaris kayu" className="h-full w-full object-cover" />
        </div>

        <div className="hero-lacak bg-slate-950 py-6 text-white">
          <div className={`${WADAH} grid items-center gap-x-10 gap-y-3 lg:grid-cols-12`}>
            <div className="lg:col-span-5">
              <h2 className="font-display text-xl font-bold tracking-tight">Sudah pesan? Lacak di sini</h2>
              <p className="mt-1 text-base text-slate-300">Lihat tahap jahit dan posisi paketnya.</p>
            </div>
            <div className="lg:col-span-7">
              <label htmlFor="hero-resi" className="sr-only">Nomor resi pesanan</label>
              <SearchResiInput inputId="hero-resi" onSearch={(resi) => navigate(`/lacak?resi=${encodeURIComponent(resi)}`)} placeholder="Nomor resi, contoh RG-2026-8812" banner />
            </div>
          </div>
        </div>
      </section>

      {daftar.length > 0 && (
        <section aria-labelledby="kebutuhan-title" className="overflow-clip bg-white pt-20 text-slate-950 lg:pt-28">
          <div className={`${WADAH} pb-10 lg:pb-12`}>
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
              <h2 id="kebutuhan-title" className={JUDUL}>Siapa yang akan memakainya?</h2>
              <Link to="/layanan" className={TAUTAN}>Semua produk dan harga</Link>
            </div>
            <p className="muncul mt-4 max-w-xl text-base leading-relaxed text-slate-700 lg:text-lg">
              Pilih satu. Baju yang dijahit dan hitungan harga di bawah ikut menyesuaikan.
            </p>
          </div>
          <KebutuhanSeragam daftar={daftar} produk={produk} onPilih={setKategori} />
        </section>
      )}

      <Perakitan jenis={jenis} warna={warna} />

      <KalkulatorHarga daftar={daftar} produk={produk} warna={warna} onKategori={setKategori} gagal={failed} onUlang={refresh} />

      {portofolio.length > 0 && (
        <section aria-labelledby="portofolio-title" className="overflow-clip bg-white py-20 lg:py-28">
          <div className={WADAH}>
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
              <h2 id="portofolio-title" className={JUDUL}>Pesanan yang sudah dikirim</h2>
              <Link to="/portofolio" className={TAUTAN}>Semua portofolio</Link>
            </div>
            <PesananTerkirim items={portofolio.slice(0, 6)} />
          </div>
        </section>
      )}

      <section aria-labelledby="pengadaan-title" className="overflow-clip bg-white pb-20 lg:pb-28">
        <div className={WADAH}>
          <h2 id="pengadaan-title" className={JUDUL}>Siap untuk pengadaan instansi</h2>
          <BerkasPengadaan produk={produk} jenis={jenis} warna={warna} />
          <div className="mt-20 empty:hidden lg:mt-28"><UlasanBeranda /></div>
        </div>
      </section>

      <section aria-labelledby="faq-title" className="bg-slate-100 py-20 lg:py-28">
        <div className={`${WADAH} grid gap-10 lg:grid-cols-12 lg:gap-16`}>
          <div className="self-start lg:sticky lg:top-28 lg:col-span-4">
            <h2 id="faq-title" className={`${JUDUL} lg:!text-4xl`}>Sebelum Anda pesan</h2>
            <a href={waLink('Halo CV Ristrich Garment, saya ingin konsultasi pengadaan seragam')} target="_blank" rel="noopener noreferrer" className={`${TAUTAN} mt-4`}>
              <IkonWhatsApp sx={{ fontSize: 20, color: '#15803d' }} aria-hidden="true" />
              Tanya admin di WhatsApp
            </a>
          </div>
          <div className="space-y-3 lg:col-span-8">
            {FAQ_LIST.map(({ q, a }) => (
              <details key={q} name="tanya-jawab" className="tanya muncul group rounded-lg bg-white">
                <summary className="flex min-h-16 cursor-pointer items-center justify-between gap-4 rounded-lg px-5 py-4 text-base font-semibold text-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700 lg:text-lg">
                  {q}
                  <IkonSudutBawah aria-hidden="true" className="shrink-0 transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
                </summary>
                <p className="max-w-2xl px-5 pb-6 text-base leading-relaxed text-slate-800">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="cta-title" className="-mb-24 overflow-clip bg-amber-500 text-slate-950">
        <div className="penutup grid">
          <div className="penutup-teks self-center py-16 lg:py-24">
            <h2 id="cta-title" className={JUDUL}>Kirim desainnya, kami hitung harganya</h2>
            <p className="muncul mt-4 max-w-lg text-base leading-relaxed lg:text-lg">
              Isi formulir dan unggah logo atau gambarnya. Nomor resi langsung terbit, harga final menyusul dari admin.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link to={pesan} className="tombol tombol-primary tombol-lg lg:px-8">Mulai pesan</Link>
              <a href={waLink('Halo CV Ristrich Garment, saya ingin konsultasi pembuatan seragam')} target="_blank" rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center text-base font-semibold underline decoration-2 underline-offset-4 hover:decoration-white">
                Tanya dulu via WhatsApp
              </a>
            </div>
          </div>
          <div className="penutup-foto h-56 overflow-clip md:h-auto">
            <img src="/foto/jahitan.webp" alt="Jahitan benang kuning di atas kain denim" loading="lazy" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
