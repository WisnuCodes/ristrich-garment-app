import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import SearchResiInput from '../components/molecules/SearchResiInput';
import { gayaKain } from '../components/molecules/AdeganLacak';
import Busana, { Ukuran, WARNA_JENIS } from '../components/molecules/Busana';
import KalkulatorHarga from '../components/organisms/KalkulatorHarga';
import Perakitan from '../components/organisms/Perakitan';
import UlasanBeranda from '../components/organisms/UlasanBeranda';
import RupiahBergerak from '../components/atoms/RupiahBergerak';
import TautanPortofolio from '../components/atoms/TautanPortofolio';
import { IkonPanahKanan, IkonPanahKiri, IkonProduk, IkonSudutBawah, IkonWhatsApp, jenisProduk } from '../components/atoms/ikon';
import { FABRIC_COLORS, formatRupiah } from '../constants/orderOptions';
import { waLink } from '../constants/kontak';
import { usePortofolio } from '../hooks/usePortofolio';
import { useProduk } from '../hooks/useProduk';

const JUDUL = 'muncul font-display text-3xl font-bold tracking-tight text-slate-950 lg:text-5xl lg:leading-[1.1]';
const TAUTAN = 'inline-flex min-h-11 items-center gap-2 text-base font-semibold text-slate-950 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-950';
const WADAH = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const WARNA_HERO = FABRIC_COLORS.filter((c) => ['Khaki', 'Navy', 'Hitam', 'Putih', 'Maroon', 'Biru Benhur', 'Hijau Army', 'Oranye Safety'].includes(c.name));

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

function RelPortofolio({ items }) {
  const rel = useRef(null);
  const geser = (arah) => rel.current.scrollBy({
    left: arah * rel.current.clientWidth * 0.7,
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  });

  return (
    <>
      <div className={`${WADAH} flex flex-wrap items-end justify-between gap-4`}>
        <div>
          <h2 id="portofolio-title" className={JUDUL}>Pesanan yang sudah dikirim</h2>
          <Link to="/portofolio" className={`${TAUTAN} mt-3`}>Semua portofolio</Link>
        </div>
        <div className="hidden gap-2 md:flex">
          <button type="button" aria-label="Geser ke kiri" onClick={() => geser(-1)} className="tombol tombol-halus tombol-lg tombol-ikon"><IkonPanahKiri /></button>
          <button type="button" aria-label="Geser ke kanan" onClick={() => geser(1)} className="tombol tombol-halus tombol-lg tombol-ikon"><IkonPanahKanan /></button>
        </div>
      </div>
      <ul ref={rel} className="rel-foto mt-10 flex snap-x gap-4 overflow-x-auto pb-4 lg:gap-6">
        {items.map((item, i) => (
          <li key={item.id} data-kartu-foto className="muncul-samping shrink-0 snap-start" style={{ '--i': i }}>
            <TautanPortofolio item={item} className="group block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">
              <span className={`block h-72 overflow-hidden rounded-lg bg-slate-200 lg:h-[26rem] ${i % 2 ? 'w-60 lg:w-80' : 'w-[19rem] sm:w-96 lg:w-[34rem]'}`}>
                <img src={item.gambar_url} alt={item.judul} width="800" height="600" loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />
              </span>
              <h3 className={`mt-4 text-base font-bold leading-snug text-slate-950 decoration-amber-500 decoration-2 underline-offset-4 group-hover:underline lg:text-lg ${i % 2 ? 'max-w-60 lg:max-w-80' : 'max-w-[19rem] sm:max-w-96'}`}>{item.judul}</h3>
              <p className="mt-1 text-sm tabular-nums text-slate-700">
                {[item.kategori, item.jumlah_produksi && `${Number(item.jumlah_produksi).toLocaleString('id-ID')} pcs`].filter(Boolean).join(', ')}
              </p>
            </TautanPortofolio>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function HomePage() {
  const navigate = useNavigate();
  const { items: portofolio } = usePortofolio();
  const { items, failed, refresh } = useProduk();
  const daftar = (items || []).filter((p) => p.harga_dasar);
  const [kategori, setKategori] = useState(null);
  const [warnaDipilih, setWarnaDipilih] = useState(null);

  // Produk baru dari admin yang jenisnya tidak dikenal tetap bisa dihitung, tetapi tidak punya gambar.
  const bergambar = daftar.filter((p) => jenisProduk(p.nama_layanan));
  const produk = daftar.find((p) => p.nama_layanan === kategori) || bergambar[0] || daftar[0];
  const tampil = bergambar.includes(produk) ? produk : bergambar[0];
  const jenis = tampil ? jenisProduk(tampil.nama_layanan) : 'kemeja';
  const warna = warnaDipilih || WARNA_JENIS[jenis] || 'Khaki';
  const pesan = produk && (kategori || warnaDipilih)
    ? `/pesan?${new URLSearchParams({ kategori: produk.nama_layanan, warna })}`
    : '/pesan';

  // Sebagian peramban tidak menganimasikan rakitan awal kalau tahapnya sudah jadi sejak gambar pertama.
  const [tahapHero, setTahapHero] = useState(1);
  useEffect(() => {
    const jeda = setTimeout(() => setTahapHero(4), 350);
    return () => clearTimeout(jeda);
  }, []);

  return (
    <MainLayout activePage="/" fullWidth>
      <section aria-labelledby="hero-title" className="hero bg-white text-slate-950">
        <div className="hero-teks flex flex-col justify-center py-10 lg:py-8">
          <h1 id="hero-title" className="font-display text-[clamp(1.8rem,9vw,3.5rem)] font-bold leading-[1.08] tracking-tight lg:text-[clamp(2.4rem,4.1vw,3.625rem)]">
            <span className="hero-rise block">Seragam kerja</span>{' '}
            <span className="hero-rise block whitespace-nowrap [--i:1]">
              sesuai{' '}
              <span className="relative isolate inline-block">
                desain Anda
                <svg aria-hidden="true" viewBox="0 0 300 24" fill="none" className="absolute left-0 top-[86%] -z-10 w-full overflow-visible">
                  <path className="hero-coret" pathLength="1" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
                    d="M4 11C82 4 196 2 296 6C214 8 118 12 52 19C122 15 192 14 252 17" />
                </svg>
              </span>
            </span>
          </h1>
          <p className="hero-rise mt-8 max-w-lg text-base leading-relaxed text-slate-800 [--i:2] lg:text-lg">
            Workshop kami di Cimahi menjahit kemeja dinas, polo, kaos, dan wearpack mulai 24 potong per desain, lengkap dengan bordir logo Anda.
          </p>
          <div className="hero-rise mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 [--i:3]">
            <Link to={pesan} className="tombol tombol-accent tombol-lg lg:px-8">Mulai pesan</Link>
            <a href="#estimasi" className={TAUTAN}>Hitung harga</a>
          </div>
        </div>

        <div className="hero-panggung relative h-[23rem] overflow-clip sm:h-[28rem] lg:h-auto" style={gayaKain(warna)}>
          <Busana jenis={jenis} warna={warna} tahap={tahapHero} viewBox="0 20 420 432" label={`Gambaran ${tampil?.nama_layanan || 'kemeja'} warna ${warna}`}
            className="hero-baju absolute inset-0 h-full w-full py-4 lg:py-6">
            <Ukuran />
          </Busana>
          <div className="contoh-kain hero-rise absolute left-4 top-4 [--i:4] sm:left-6 sm:top-6">
            <span aria-hidden="true" className="contoh-kain-potongan block h-11 w-11 sm:h-16 sm:w-16 lg:h-24 lg:w-24" />
            <p className="mt-2 hidden max-w-24 text-sm sm:block font-semibold leading-snug">{warna}</p>
          </div>
        </div>

        <div className="hero-pilih flex min-h-[11.5rem] flex-col justify-center gap-3 bg-slate-100 py-5 lg:min-h-[8.5rem] xl:flex-row-reverse xl:items-start xl:justify-between">
          {!items && !failed && <div aria-busy="true" className="w-full flex-1 self-stretch rounded-lg bg-slate-200/60" />}
          {tampil && (
            <>
              <p aria-live="polite" className="flex flex-wrap items-baseline justify-between gap-x-4 text-base font-semibold leading-snug xl:block xl:max-w-56 xl:pt-1.5 xl:text-right">
                <span>{tampil.nama_layanan}</span>
                <span className="whitespace-nowrap tabular-nums xl:mt-1 xl:block xl:font-display xl:text-2xl xl:font-bold xl:tracking-tight">
                  <span className="text-base font-semibold tracking-normal">mulai </span><RupiahBergerak nilai={tampil.harga_dasar} />
                </span>
              </p>
              <div className="min-w-0 xl:shrink-0">
                <fieldset>
                  <legend className="sr-only">Jenis pakaian</legend>
                  <div className="flex">
                    {bergambar.slice(0, 6).map((p) => (
                      <label key={p.id} title={p.nama_layanan} className="pilih-jenis">
                        <input type="radio" name="hero-jenis" className="sr-only" checked={p === tampil} onChange={() => setKategori(p.nama_layanan)} aria-label={p.nama_layanan} />
                        <IkonProduk nama={p.nama_layanan} />
                      </label>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="mt-1">
                  <legend className="sr-only">Warna kain</legend>
                  <div className="flex">
                    {WARNA_HERO.map((c) => (
                      <label key={c.name} title={c.name} className="pilih-warna">
                        <input type="radio" name="hero-warna" className="sr-only" checked={c.name === warna} onChange={() => setWarnaDipilih(c.name)} aria-label={c.name} />
                        <span style={{ backgroundColor: c.hex }} />
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>
            </>
          )}
        </div>

        <div className="hero-lacak flex flex-col justify-center bg-slate-950 py-6 text-white lg:py-5">
          <h2 className="font-display text-lg font-bold tracking-tight">Sudah pesan? Lacak di sini</h2>
          <div className="mt-3">
            <label htmlFor="hero-resi" className="sr-only">Nomor resi pesanan</label>
            <SearchResiInput inputId="hero-resi" onSearch={(resi) => navigate(`/lacak?resi=${encodeURIComponent(resi)}`)} placeholder="Nomor resi, contoh RG-2026-8812" banner />
          </div>
        </div>
      </section>

      {daftar.length > 0 && (
        <section aria-labelledby="produk-title" className="overflow-clip bg-white py-20 lg:py-28">
          <div className={WADAH}>
            <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
              <h2 id="produk-title" className={JUDUL}>Pilih pakaian, lihat harganya</h2>
              <Link to="/layanan" className={TAUTAN}>Bahan dan tabel ukuran</Link>
            </div>
            <ul className="mt-12 grid grid-cols-2 gap-y-12 md:grid-cols-3 lg:grid-cols-6">
              {daftar.slice(0, 6).map((p, i) => {
                const j = jenisProduk(p.nama_layanan);
                return (
                  <li key={p.id} className="rel-baju" style={{ '--i': i }}>
                    <Link to={`/layanan/${p.id}`} className="group block h-full px-2 pb-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700">
                      {j
                        ? <Busana jenis={j} warna={WARNA_JENIS[j]} gantungan viewBox="20 0 360 400" className="rel-ayun w-full" />
                        : <img src={p.gambar_url} alt="" loading="lazy" className="aspect-[9/10] w-full object-cover pt-6" />}
                      <h3 className="mt-5 text-base font-bold leading-snug text-slate-950 decoration-amber-500 decoration-2 underline-offset-4 group-hover:underline">{p.nama_layanan}</h3>
                      <p className="mt-1 text-base tabular-nums text-slate-800">mulai {formatRupiah(p.harga_dasar)}</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      <Perakitan jenis={jenis} warna={warna} />

      <KalkulatorHarga daftar={daftar} produk={produk} warna={warna} onKategori={setKategori} gagal={failed} onUlang={refresh} pesanHref={pesan} />

      {portofolio.length > 0 && (
        <section aria-labelledby="portofolio-title" className="bagian-foto overflow-clip bg-white py-20 lg:py-28">
          <RelPortofolio items={portofolio.slice(0, 6)} />
        </section>
      )}

      <section aria-labelledby="pengadaan-title" className="overflow-clip bg-white pb-20 lg:pb-28">
        <div className={WADAH}>
          <h2 id="pengadaan-title" className={JUDUL}>Siap untuk pengadaan instansi</h2>
          <div className="mt-10 grid overflow-clip rounded-lg text-slate-950 md:grid-cols-2">
            <div className="bayar-awal bg-amber-500 p-6 sm:p-10">
              <p className="font-display text-6xl font-bold tracking-tight tabular-nums lg:text-8xl">50%</p>
              <p className="mt-4 max-w-sm text-lg font-semibold leading-snug">DP saat PO atau SPK disepakati</p>
            </div>
            <div className="bayar-akhir bg-slate-950 p-6 text-white sm:p-10">
              <p className="font-display text-6xl font-bold tracking-tight tabular-nums lg:text-8xl">50%</p>
              <p className="mt-4 max-w-sm text-lg font-semibold leading-snug">Pelunasan setelah semua pakaian lolos QC dan siap dikirim</p>
            </div>
          </div>
          <dl className="mt-10 grid gap-8 md:grid-cols-2">
            <div className="muncul sm:px-10">
              <dt className="text-xl font-bold text-slate-950">Faktur pajak dan SPK</dt>
              <dd className="mt-2 text-base leading-relaxed text-slate-800">CV berbadan hukum dengan NIB dan NPWP. Kami menerbitkan faktur pajak PPN/PPh, SPK, dan kuitansi untuk administrasi pengadaan.</dd>
            </div>
            <div className="muncul sm:px-10">
              <dt className="text-xl font-bold text-slate-950">Sampel sebelum produksi</dt>
              <dd className="mt-2 text-base leading-relaxed text-slate-800">Pesanan 100 pcs ke atas dibuatkan 1 pcs sampel lengkap dengan bordir dan sablonnya, untuk disetujui sebelum kain dipotong.</dd>
            </div>
          </dl>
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
        <div className={`${WADAH} grid gap-8 pt-16 md:grid-cols-[minmax(0,1fr)_20rem] lg:grid-cols-[minmax(0,1fr)_26rem] lg:pt-20`}>
          <div className="self-center md:pb-20">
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
          <Busana jenis={jenis} warna={warna} viewBox="20 30 360 250" className="penutup-baju mx-auto w-full max-w-sm" />
        </div>
      </section>
    </MainLayout>
  );
}
