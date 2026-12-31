import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import MainLayout from "../components/templates/MainLayout";
import SearchResiInput from "../components/molecules/SearchResiInput";
import { catalogService } from "../services/trackingService";
import {
  BORDIR_POSISI,
  hitungEstimasi,
  formatRupiah,
} from "../constants/orderOptions";
import CalculateOutlined from "@mui/icons-material/CalculateOutlined";
import ReceiptLongOutlined from "@mui/icons-material/ReceiptLongOutlined";
import ArrowForward from "@mui/icons-material/ArrowForward";
import ArrowBack from "@mui/icons-material/ArrowBack";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { waLink } from '../constants/kontak';
import { useProduk } from '../hooks/useProduk';
import UlasanBeranda from '../components/organisms/UlasanBeranda';

const QTY_MIN = 24;
const QTY_MAX = 1000;

const MESIN_WORKSHOP = [
  {
    nama: "Bordir komputer Tajima",
    fungsi: "Logo instansi, nama personil, dan lencana dibordir dengan file desain yang sama untuk setiap potong, jadi hasilnya seragam dari pcs pertama sampai terakhir.",
  },
  {
    nama: "Jahit Juki dan obras 5 benang",
    fungsi: "Jahitan lurus yang rapat dan tepi kain diobras berlapis supaya tidak terurai saat dipakai kerja lapangan dan dicuci berulang.",
  },
  {
    nama: "Meja sablon rel dan curing oven",
    fungsi: "Tinta plastisol dan rubber dipanaskan sampai matang supaya sablon tidak retak atau mengelupas setelah dicuci mesin.",
  },
  {
    nama: "Setrika uap dan vacuum table",
    fungsi: "Kerutan dihilangkan dengan uap bertekanan sebelum pakaian dilipat dan dikemas per ukuran.",
  },
];

const PENGADAAN = [
  {
    judul: "Faktur pajak dan SPK",
    isi: "CV berbadan hukum dengan NIB dan NPWP, bisa menerbitkan faktur pajak PPN/PPh, SPK, dan kuitansi untuk administrasi pengadaan.",
  },
  {
    judul: "Sampel sebelum produksi",
    isi: "Pesanan 100 pcs ke atas dibuatkan 1 pcs sampel lengkap dengan bordir dan sablonnya untuk disetujui sebelum kain dipotong.",
  },
  {
    judul: "Bayar bertahap",
    isi: "DP 50% saat PO atau SPK disepakati, pelunasan 50% setelah semua pakaian lolos QC dan siap dikirim.",
  },
];

const PRODUCTION_STAGES = [
  {
    title: "Konsultasi & Sampel",
    tool: "Nagata, Taipan, Lacoste",
    desc: "Gramasi kain dan fitting ukuran SNI ditentukan bersama, lalu 1 pcs sampel fisik dibuat untuk disetujui sebelum kain dipotong.",
    spec: "Sampel gratis untuk 100+ pcs",
  },
  {
    title: "Pola & Potong",
    tool: "CAD Optitex, pisau potong elektrik",
    desc: "Pola didigitalkan agar bentangan kain efisien, kemudian kain dipotong bertumpuk dengan pisau elektrik.",
    spec: "Toleransi ±0,5 cm",
  },
  {
    title: "Bordir & Sablon",
    tool: "Tajima 12 kepala",
    desc: "Logo instansi dibordir serentak di 12 kepala mesin agar kerapatan benang sama di setiap potong.",
    spec: "1.000 tusukan per menit",
  },
  {
    title: "Jahit & Rakit",
    tool: "Juki DDL-9000",
    desc: "Jahitan rantai di pundak, obras 5 benang anti-jebol, dan bartack penguat di titik yang paling sering tertarik.",
    spec: "Obras 5 benang",
  },
  {
    title: "QC Akhir",
    tool: "Setrika uap Stirovap",
    desc: "Ukuran dan jahitan diperiksa di 5 titik, sisa benang dibersihkan, lalu pakaian disetrika uap. Status resi berubah menjadi Selesai.",
    spec: "Cek status resi",
  },
];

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

function PriceList({ produk }) {
  return (
    <div className="text-sm text-slate-600">
      <p>Harga awal per potong, sebelum bordir, sablon, dan aksesori.</p>
      <ul className="divide-y divide-slate-200 mt-2">
        {produk.slice(0, 5).map(({ id, nama_layanan: kategori, harga_dasar: harga }) => (
          <li key={id}>
            <Link to={`/pesan?kategori=${encodeURIComponent(kategori)}`}
              className="flex items-center justify-between gap-2 min-h-12 font-medium hover:underline">
              {kategori}
              <span className="tabular-nums font-bold text-slate-950">{formatRupiah(harga)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function HeroProjects({ projects, loading, produk }) {
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState([]);
  const photos = projects.filter(item => item.gambar_url && !failed.includes(item.id));
  const current = index % (photos.length || 1);
  const photo = photos[current];

  if (loading) return <div aria-busy="true" className="mb-14 aspect-[4/3] md:aspect-[4/5] lg:aspect-[8/7] rounded-2xl bg-slate-100" />;
  if (!photo) return (
    <div className="p-5 sm:p-8 rounded-2xl bg-slate-50">
      <h2 className="text-xl font-bold mb-3">Harga dasar</h2>
      <PriceList produk={produk} />
    </div>
  );

  return (
    <figure className="min-w-0">
      <Link to={`/portofolio/${photo.id}`} className="block relative rounded-2xl overflow-hidden focus-visible:outline-offset-4">
        <img key={photo.id} src={photo.gambar_url} alt={photo.judul} fetchPriority="high"
          onError={() => setFailed(ids => [...ids, photo.id])}
          className="hero-photo w-full aspect-[4/3] md:aspect-[4/5] lg:aspect-[8/7] object-cover bg-slate-100" />
        <svg aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none" fill="none">
          <mask id="hero-stitch-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect className="hero-stitch-path" pathLength="1" stroke="white" strokeWidth="8" />
          </mask>
          <g mask="url(#hero-stitch-mask)">
            <rect className="hero-stitch" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="10 8" />
          </g>
        </svg>
      </Link>
      <figcaption className="flex items-center justify-between gap-3 pt-3">
        <Link to={`/portofolio/${photo.id}`} aria-live="polite" className="min-w-0 text-sm font-semibold hover:underline underline-offset-4">
          <span className="block text-xs text-slate-600 font-medium mb-1">Portofolio produksi</span>
          <span className="line-clamp-2">{photo.judul}</span>
        </Link>
        {photos.length > 1 && (
          <div className="flex shrink-0 items-center gap-2">
            <span className="mr-1 text-sm text-slate-600 tabular-nums">{current + 1}/{photos.length}</span>
            <button type="button" aria-label="Proyek sebelumnya" onClick={() => setIndex(current + photos.length - 1)}
              className="w-11 h-11 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-95 transition"><ArrowBack fontSize="small" /></button>
            <button type="button" aria-label="Proyek berikutnya" onClick={() => setIndex(current + 1)}
              className="w-11 h-11 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-95 transition"><ArrowForward fontSize="small" /></button>
          </div>
        )}
      </figcaption>
    </figure>
  );
}
export default function HomePage() {
  const navigate = useNavigate();
  const [portofolioList, setPortofolioList] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  // Live Estimator State
  const { items: produk, failed, refresh } = useProduk();
  const berharga = (produk || []).filter((p) => p.harga_dasar);
  const [calcKategori, setCalcKategori] = useState(null);
  const [calcBahan, setCalcBahan] = useState(null);
  const calcProduk = berharga.find((p) => p.nama_layanan === calcKategori) || berharga[0];
  const bahanDipilih = calcBahan || calcProduk?.bahan?.[0]?.nama;
  const [calcBordir, setCalcBordir] = useState(["dada_kiri"]);
  const [calcQty, setCalcQty] = useState(50);
  const [calcQtyInput, setCalcQtyInput] = useState("50");

  // FAQ Accordion State (default closed)
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const portofolioRes = await catalogService.getPortofolio();
        if (isMounted) {
          setPortofolioList((portofolioRes.data || []).slice(0, 6));
          setLoadingData(false);
        }
      } catch (err) {
        if (isMounted) {
          setLoadingData(false);
        }
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleTrackResi = (resi) => {
    if (!resi || !resi.trim()) return;
    navigate(`/lacak?resi=${encodeURIComponent(resi.trim())}`);
  };

  const handleKategoriChange = (newKat) => {
    setCalcKategori(newKat);
    setCalcBahan(null);
  };

  const handleQtyInput = (raw) => {
    setCalcQtyInput(raw);
    const n = parseInt(raw, 10);
    if (!Number.isNaN(n)) {
      setCalcQty(Math.min(QTY_MAX, Math.max(QTY_MIN, n)));
    }
  };

  const estimasi = hitungEstimasi({
    produk: calcProduk,
    jenisBahan: bahanDipilih,
    bordir: calcBordir,
    jumlahEmblem: 0,
    sablonJenis: "tidak",
    sablonPosisi: [],
    tambahan: [],
    totalPcs: calcQty,
  });

  return (
    <MainLayout activePage="/" fullWidth={true}>
      <div className="bg-white text-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 lg:pb-10">
          <section aria-labelledby="hero-title" className="grid md:grid-cols-2 items-center gap-8 lg:gap-12 pt-8 pb-8 lg:pt-12 lg:pb-12">
            <div className="min-w-0">
              <h1 id="hero-title" className="text-[clamp(1.7rem,8.6vw,3.25rem)] md:text-[clamp(1.85rem,4.4vw,3.75rem)] leading-[1.12] font-bold tracking-tight font-display">
                <span className="hero-rise block">Seragam kerja</span>{" "}
                <span className="hero-rise block whitespace-nowrap [--i:1]">
                  sesuai{" "}
                  <span className="relative isolate inline-block">
                    desain Anda
                    <svg aria-hidden="true" viewBox="0 0 300 24" fill="none" className="absolute left-0 top-[86%] -z-10 w-full overflow-visible">
                      <path className="hero-coret" pathLength="1" stroke="#f59e0b" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round"
                        d="M4 11C82 4 196 2 296 6C214 8 118 12 52 19C122 15 192 14 252 17" />
                    </svg>
                  </span>
                </span>
              </h1>
              <p className="hero-rise [--i:2] mt-8 text-base lg:text-lg text-slate-700 leading-relaxed max-w-lg">
                Pilih bahan dan unggah logo tim Anda. Workshop kami di Cimahi menjahit kemeja dinas, polo, dan wearpack mulai 24 potong per desain.
              </p>
              <div className="hero-rise [--i:3] mt-7 flex gap-3 text-base font-semibold max-[360px]:flex-col">
                <Link to="/pesan" className="inline-flex items-center justify-center min-h-12 px-5 lg:px-7 rounded-lg bg-amber-500 hover:bg-amber-400 active:scale-[0.98] transition">
                  Mulai pesan
                </Link>
                <Link to="/layanan" className="inline-flex items-center justify-center min-h-12 px-5 lg:px-7 rounded-lg bg-slate-100 hover:bg-slate-200 active:scale-[0.98] transition">
                  Lihat produk
                </Link>
              </div>
              <div className="hero-rise [--i:4] mt-3 flex flex-wrap items-center gap-x-5 text-sm font-medium text-slate-700">
                <details className="group leading-none open:w-full">
                  <summary className="inline-flex items-center min-h-11 cursor-pointer gap-1 hover:underline underline-offset-4">
                    Harga dasar <KeyboardArrowDownIcon fontSize="small" className="group-open:rotate-180" />
                  </summary>
                  <PriceList produk={berharga} />
                </details>
                <a href="#estimasi" className="inline-flex gap-1.5 min-h-11 items-center hover:underline underline-offset-4">
                  <CalculateOutlined sx={{ fontSize: 18 }} /> Hitung estimasi
                </a>
              </div>
            </div>
            <HeroProjects projects={portofolioList} loading={loadingData} produk={berharga} />
          </section>

          <section aria-labelledby="tracking-title" className="grid md:grid-cols-[1fr_1.25fr] lg:grid-cols-2 items-center gap-4 lg:gap-12 xl:gap-16 bg-slate-900 text-white rounded-2xl p-5 sm:p-6 lg:px-8">
            <div className="flex items-center gap-4">
              <ReceiptLongOutlined aria-hidden="true" className="text-amber-400" sx={{ fontSize: 32, display: { xs: "none", lg: "block" } }} />
              <div>
                <h2 id="tracking-title" className="text-lg lg:text-xl font-bold tracking-tight">Lacak pesanan</h2>
                <p className="mt-1 text-sm text-slate-200">Cek konfirmasi admin dan perkembangan produksi.</p>
              </div>
            </div>
            <label htmlFor="hero-resi" className="sr-only">Nomor resi pesanan</label>
            <SearchResiInput inputId="hero-resi" onSearch={handleTrackResi} placeholder="Nomor resi" banner />
          </section>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 space-y-24">
        {/* 2. ALUR PRODUKSI */}
        <section aria-labelledby="alur-produksi-title" className="mb-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <h2
                id="alur-produksi-title"
                className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight font-display"
              >
                Lima tahap dari sampel sampai siap kirim
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Kemeja PDH, polo, kaos, dan wearpack dikerjakan dengan urutan
                yang sama di workshop Cimahi. Perkembangannya bisa Anda pantau
                lewat nomor resi sejak PO disepakati.
              </p>
            </div>
            <Link
              to="/layanan"
              className="shrink-0 self-start md:self-auto inline-flex items-center min-h-[44px] text-sm font-semibold text-slate-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-900 transition-colors rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
            >
              Spesifikasi bahan &amp; size chart
            </Link>
          </div>

          <ol className="grid grid-cols-1 lg:grid-cols-5 gap-y-10 lg:gap-x-8">
            {PRODUCTION_STAGES.map((stage, idx) => {
              const isLast = idx === PRODUCTION_STAGES.length - 1;
              return (
                <li
                  key={stage.title}
                  data-ui="pipeline-step"
                  className="relative flex flex-col pl-8 lg:pl-0 lg:pt-9 max-w-xl"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute bg-slate-200 left-[5px] top-1 -bottom-10 w-1 lg:left-0 lg:top-[5px] lg:bottom-auto lg:w-auto lg:h-1 ${
                      isLast ? "hidden lg:block lg:right-0" : "lg:-right-8"
                    }`}
                  />
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 top-[3px] lg:top-0 w-3.5 h-3.5 rounded-[3px] ${
                      isLast ? "bg-amber-500" : "bg-slate-900"
                    }`}
                  />
                  <h3 className="text-base font-bold text-slate-950 font-display leading-snug">
                    {stage.title}
                  </h3>
                  <p className="text-xs font-medium text-slate-500 mt-1">
                    {stage.tool}
                  </p>
                  <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                    {stage.desc}
                  </p>
                  <div className="mt-auto pt-4">
                    {isLast ? (
                      <Link
                        to="/lacak"
                        className="inline-flex items-center min-h-[44px] text-sm font-semibold text-slate-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-900 transition-colors rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                      >
                        {stage.spec}
                      </Link>
                    ) : (
                      <p className="flex items-center min-h-[44px] text-sm font-semibold text-slate-900 tabular-nums">
                        {stage.spec}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section
          id="estimasi"
          aria-labelledby="estimasi-title"
          className="scroll-mt-24 bg-white rounded-3xl px-6 py-8 sm:p-10 lg:p-12"
        >
          <div className="max-w-2xl">
            <h2
              id="estimasi-title"
              className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight font-display"
            >
              Hitung perkiraan harga
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Pakai tarif yang sama dengan form pesanan. Sablon, emblem, dan
              tambahan lain bisa dipilih nanti di form.
            </p>
          </div>

          {failed ? (
            <p role="alert" className="mt-8 rounded-2xl bg-slate-100 p-6 text-sm text-slate-700">
              Daftar harga belum bisa dimuat.{" "}
              <button type="button" onClick={refresh} className="min-h-[44px] font-semibold text-slate-950 underline underline-offset-4">
                Coba lagi
              </button>
            </p>
          ) : !calcProduk ? (
            <div aria-busy="true" className="mt-8 h-[36rem] rounded-2xl bg-slate-100" />
          ) : (
          <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-12">
            <div className="space-y-8 min-w-0">
              <fieldset>
                <legend className="text-sm font-semibold text-slate-900 mb-3">
                  Jenis pakaian
                </legend>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {berharga.map(({ id, nama_layanan: kat }) => (
                    <label
                      key={id}
                      className={`flex items-center min-h-[48px] px-3.5 py-2 rounded-lg text-sm font-semibold leading-snug cursor-pointer transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-amber-600 ${
                        calcProduk.nama_layanan === kat
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      <input
                        type="radio"
                        name="calc-kategori"
                        value={kat}
                        checked={calcProduk.nama_layanan === kat}
                        onChange={() => handleKategoriChange(kat)}
                        className="sr-only"
                      />
                      {kat}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid gap-8 sm:grid-cols-2">
                <fieldset>
                  <legend className="text-sm font-semibold text-slate-900 mb-3">
                    Bahan
                  </legend>
                  <div className="space-y-1">
                    {(calcProduk.bahan || []).map(
                      ({ nama, selisih }) => (
                        <label
                          key={nama}
                          className="flex items-center gap-3 min-h-[44px] px-2 -mx-2 rounded-md cursor-pointer hover:bg-slate-50"
                        >
                          <input
                            type="radio"
                            name="calc-bahan"
                            value={nama}
                            checked={bahanDipilih === nama}
                            onChange={() => setCalcBahan(nama)}
                            className="w-4 h-4 accent-slate-900 cursor-pointer"
                          />
                          <span className="flex-1 text-sm text-slate-800">
                            {nama}
                          </span>
                          <span className="text-sm text-slate-500 tabular-nums">
                            {selisih > 0 ? `+${formatRupiah(selisih)}` : "harga dasar"}
                          </span>
                        </label>
                      ),
                    )}
                  </div>
                </fieldset>

                <fieldset>
                  <legend className="text-sm font-semibold text-slate-900 mb-3">
                    Bordir logo
                  </legend>
                  <div className="space-y-1">
                    {BORDIR_POSISI.map((pos) => (
                      <label
                        key={pos.id}
                        className="flex items-center gap-3 min-h-[44px] px-2 -mx-2 rounded-md cursor-pointer hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={calcBordir.includes(pos.id)}
                          onChange={() =>
                            setCalcBordir((prev) =>
                              prev.includes(pos.id)
                                ? prev.filter((x) => x !== pos.id)
                                : [...prev, pos.id],
                            )
                          }
                          className="w-4 h-4 accent-slate-900 cursor-pointer"
                        />
                        <span className="flex-1 text-sm text-slate-800">
                          {pos.label}
                        </span>
                        <span className="text-sm text-slate-500 tabular-nums">
                          +{formatRupiah(pos.harga)}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              </div>

              <div>
                <div className="flex items-end justify-between gap-4 mb-3">
                  <label
                    htmlFor="calc-qty"
                    className="text-sm font-semibold text-slate-900"
                  >
                    Jumlah pesanan
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="calc-qty"
                      type="number"
                      inputMode="numeric"
                      min={QTY_MIN}
                      max={QTY_MAX}
                      value={calcQtyInput}
                      onChange={(e) => handleQtyInput(e.target.value)}
                      onBlur={() => setCalcQtyInput(String(calcQty))}
                      className="w-24 min-h-[44px] px-3 rounded-lg bg-slate-100 text-right text-base font-bold text-slate-950 tabular-nums focus:outline focus:outline-2 focus:outline-amber-600"
                    />
                    <span className="text-sm text-slate-600">pcs</span>
                  </div>
                </div>
                <input
                  type="range"
                  aria-label="Geser jumlah pesanan"
                  min={QTY_MIN}
                  max={QTY_MAX}
                  step={1}
                  value={calcQty}
                  onChange={(e) => handleQtyInput(e.target.value)}
                  className="w-full h-11 accent-slate-900 cursor-pointer"
                />
                <p className="text-sm text-slate-500 mt-1">
                  Potongan 4% mulai 50 pcs, 8% mulai 100 pcs, dan 12% mulai 200
                  pcs. Minimal {QTY_MIN} pcs per desain.
                </p>
              </div>
            </div>

            <aside
              aria-labelledby="hasil-estimasi-title"
              aria-live="polite"
              className="self-start lg:sticky lg:top-24 rounded-2xl bg-slate-100 p-6 sm:p-7"
            >
              <h3 id="hasil-estimasi-title" className="text-sm font-semibold text-slate-600">
                Perkiraan per pcs
              </h3>
              <p className="text-4xl font-black text-slate-950 tracking-tight tabular-nums mt-1 font-display">
                {formatRupiah(estimasi.hargaSatuan)}
              </p>

              <dl className="mt-6 space-y-2.5 text-sm">
                {estimasi.rincian.map((r) => (
                  <div key={r.label} className="flex justify-between gap-4">
                    <dt className="text-slate-600">{r.label}</dt>
                    <dd className={`tabular-nums font-semibold ${r.nilai < 0 ? "text-emerald-700" : "text-slate-900"}`}>
                      {formatRupiah(r.nilai)}
                    </dd>
                  </div>
                ))}
                <div className="flex justify-between gap-4 pt-4 mt-4 border-t-2 border-slate-200">
                  <dt className="font-semibold text-slate-900">
                    Total <span className="tabular-nums">{calcQty}</span> pcs
                  </dt>
                  <dd className="text-lg font-black text-slate-950 tabular-nums">
                    {formatRupiah(estimasi.total)}
                  </dd>
                </div>
              </dl>

              <Link
                to={`/pesan?kategori=${encodeURIComponent(calcProduk.nama_layanan)}`}
                className="mt-6 flex items-center justify-center min-h-[48px] px-5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                Pesan dengan pilihan ini
              </Link>
              <p className="text-sm text-slate-600 mt-4 leading-relaxed">
                Ini perkiraan. Harga final dikirim admin setelah desain dan
                ukuran dicek.
              </p>
            </aside>
          </div>
          )}
        </section>

        <section
          aria-labelledby="fasilitas-title"
          className="grid gap-10 lg:grid-cols-12 lg:gap-16"
        >
          <div className="lg:col-span-4">
            <h2
              id="fasilitas-title"
              className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight font-display"
            >
              Mesin yang mengerjakan pesanan Anda
            </h2>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Semua tahap dari potong sampai setrika dikerjakan di satu
              workshop, jadi jadwal tidak bergantung pada vendor luar.
            </p>
          </div>

          <dl className="lg:col-span-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {MESIN_WORKSHOP.map((m) => (
              <div key={m.nama}>
                <dt className="text-base font-bold text-slate-950 font-display leading-snug">
                  {m.nama}
                </dt>
                <dd className="text-sm text-slate-600 mt-1.5 leading-relaxed">
                  {m.fungsi}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section
          aria-labelledby="pengadaan-title"
          className="rounded-3xl bg-slate-900 text-white px-6 py-10 sm:p-10 lg:p-12"
        >
          <h2
            id="pengadaan-title"
            className="text-2xl sm:text-3xl font-extrabold tracking-tight font-display max-w-2xl"
          >
            Siap untuk pengadaan instansi dan BUMN
          </h2>
          <dl className="mt-8 grid gap-8 md:grid-cols-3">
            {PENGADAAN.map((p) => (
              <div key={p.judul}>
                <dt className="text-base font-bold text-amber-400">{p.judul}</dt>
                <dd className="text-sm text-slate-300 mt-2 leading-relaxed">
                  {p.isi}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="portofolio-title">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <h2
                id="portofolio-title"
                className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight font-display"
              >
                Pesanan yang sudah dikirim
              </h2>
              <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                Seragam kantor, kaos acara, sampai rompi proyek, lengkap dengan
                jumlah produksinya.
              </p>
            </div>
            <Link
              to="/portofolio"
              className="shrink-0 inline-flex items-center min-h-[44px] text-sm font-semibold text-slate-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-900 transition-colors rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
            >
              Semua portofolio
            </Link>
          </div>

          {loadingData ? (
            <div
              aria-hidden="true"
              className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 animate-pulse motion-reduce:animate-none"
            >
              {[0, 1, 2].map((i) => (
                <div key={i}>
                  <div className="aspect-[4/3] rounded-2xl bg-slate-200" />
                  <div className="h-4 w-2/3 rounded bg-slate-200 mt-4" />
                  <div className="h-3 w-1/3 rounded bg-slate-200 mt-2" />
                </div>
              ))}
            </div>
          ) : portofolioList.length === 0 ? (
            <p className="rounded-2xl bg-white px-6 py-8 text-sm text-slate-600">
              Dokumentasi pesanan belum diunggah admin. Contoh hasil kerja bisa
              diminta lewat WhatsApp.
            </p>
          ) : (
            <ul className="grid gap-x-6 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
              {portofolioList.map((item, idx) => (
                <li
                  key={item.id}
                  className={idx === 0 ? "md:col-span-2 lg:row-span-2 flex flex-col" : ""}
                >
                  <Link
                    to={`/portofolio/${item.id}`}
                    className="group flex flex-col h-full rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600"
                  >
                    <div
                      className={`overflow-hidden rounded-2xl bg-slate-200 ${
                        idx === 0 ? "aspect-[4/3] lg:aspect-auto lg:flex-1 lg:min-h-[360px]" : "aspect-[4/3]"
                      }`}
                    >
                      <img
                        src={item.gambar_url}
                        alt={item.judul}
                        width="800"
                        height="600"
                        loading="lazy"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02] motion-reduce:transition-none"
                      />
                    </div>
                    <h3
                      className={`font-bold text-slate-950 font-display leading-snug mt-4 group-hover:underline decoration-amber-500 decoration-2 underline-offset-4 ${
                        idx === 0 ? "text-xl" : "text-base"
                      }`}
                    >
                      {item.judul}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      {item.kategori}
                      {item.jumlah_produksi ? (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-slate-400">/</span>
                          <span className="tabular-nums">
                            {Number(item.jumlah_produksi).toLocaleString("id-ID")} pcs
                          </span>
                        </>
                      ) : null}
                      {item.teknik_identitas ? (
                        <>
                          <span aria-hidden="true" className="mx-1.5 text-slate-400">/</span>
                          {item.teknik_identitas}
                        </>
                      ) : null}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <UlasanBeranda />

        <section
          aria-labelledby="faq-title"
          className="grid gap-10 lg:grid-cols-12 lg:gap-16"
        >
          <div className="lg:col-span-4">
            <h2
              id="faq-title"
              className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight font-display"
            >
              Sebelum Anda pesan
            </h2>
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">
              Jawaban untuk minimal order, sampel, pembayaran, dan garansi.
              Pertanyaan lain bisa langsung ke admin.
            </p>
            <a
              href={waLink('Halo CV Ristrich Garment, saya ingin konsultasi pengadaan seragam')}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-2 min-h-[44px] text-sm font-semibold text-slate-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-900 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
            >
              <WhatsAppIcon sx={{ fontSize: 18, color: "#15803d" }} aria-hidden="true" />
              Tanya admin di WhatsApp
            </a>
          </div>

          <div className="lg:col-span-8 space-y-2">
            {FAQ_LIST.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={faq.q}
                  className={`rounded-xl transition-colors ${isOpen ? "bg-white" : "bg-slate-100 hover:bg-slate-200/70"}`}
                >
                  <h3>
                    <button
                      type="button"
                      id={`faq-btn-${idx}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-panel-${idx}`}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="w-full text-left min-h-[56px] px-5 py-4 flex items-center justify-between gap-4 text-sm sm:text-base font-semibold text-slate-950 cursor-pointer rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-600"
                    >
                      <span>{faq.q}</span>
                      <KeyboardArrowDownIcon
                        aria-hidden="true"
                        sx={{ fontSize: 22 }}
                        className={`shrink-0 text-slate-500 transition-transform duration-200 motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                  </h3>
                  {isOpen && (
                    <div
                      id={`faq-panel-${idx}`}
                      role="region"
                      aria-labelledby={`faq-btn-${idx}`}
                      className="px-5 pb-5 text-sm text-slate-700 leading-relaxed max-w-3xl"
                    >
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <section
          aria-labelledby="cta-title"
          className="rounded-3xl bg-amber-500 text-slate-950 px-6 py-10 sm:p-12 grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-center"
        >
          <div className="max-w-2xl">
            <h2
              id="cta-title"
              className="text-3xl sm:text-4xl font-black tracking-tight font-display"
            >
              Kirim desainnya, kami hitung harganya.
            </h2>
            <p className="text-base text-slate-900 mt-3 leading-relaxed">
              Isi form pesanan dan unggah logo atau mockup. Nomor resi langsung
              terbit, harga final menyusul dari admin.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link
              to="/pesan"
              className="inline-flex items-center min-h-[52px] px-7 rounded-lg bg-slate-950 hover:bg-slate-800 text-white text-base font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
            >
              Mulai pesan
            </Link>
            <a
              href={waLink('Halo CV Ristrich Garment, saya ingin konsultasi pembuatan seragam')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center min-h-[44px] text-base font-semibold text-slate-950 underline decoration-2 underline-offset-4 hover:decoration-slate-950/50 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
            >
              Tanya dulu via WhatsApp
            </a>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
