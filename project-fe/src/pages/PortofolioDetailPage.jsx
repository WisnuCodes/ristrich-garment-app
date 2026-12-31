import { useEffect, useRef, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import { ProjectPhoto, fotoBesar, quantity } from '../components/organisms/PortfolioGrid';
import Kata from '../components/atoms/Kata';
import TautanPortofolio from '../components/atoms/TautanPortofolio';
import { catalogService } from '../services/trackingService';
import { IkonPanahKanan, IkonWhatsApp, jenisProduk } from '../components/atoms/ikon';
import BandingDesain from '../components/molecules/BandingDesain';
import BagikanTautan from '../components/molecules/BagikanTautan';
import RakBaju from '../components/molecules/RakBaju';
import { WARNA_JENIS } from '../components/molecules/Busana';
import { FABRIC_COLORS, formatRupiah, hitungEstimasi } from '../constants/orderOptions';
import { useJudul } from '../hooks/useJudul';
import { useProduk } from '../hooks/useProduk';
import { waLink } from '../constants/kontak';

const WADAH = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const JUDUL = 'kata-gulir font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]';
const BATAS_BAJU = 2000;
const TANPA = [];

/** Seluruh pesanan tergantung di rak, masuk saat bagiannya terlihat. */
function RakPesanan({ item, jenis }) {
  const wadah = useRef(null);
  const [terlihat, setTerlihat] = useState(false);
  const jumlah = item.jumlah_produksi;
  const perBaju = Math.ceil(jumlah / BATAS_BAJU);
  const disebut = FABRIC_COLORS.find((c) => item.deskripsi_singkat?.toLowerCase().includes(`warna ${c.name.toLowerCase()}`));

  useEffect(() => {
    const amati = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setTerlihat(true);
      amati.disconnect();
    }, { threshold: 0.35 });
    amati.observe(wadah.current);
    return () => amati.disconnect();
  }, []);

  return (
    <>
      <div className={WADAH}>
        <h2 id="rak-judul" className={JUDUL}><Kata>{`${quantity(item)} dalam satu pesanan`}</Kata></h2>
        <p className="muncul mt-4 max-w-2xl text-base leading-relaxed lg:text-lg">
          Satu baju di rak mewakili {perBaju.toLocaleString('id-ID')} pcs. Gerakkan kursor atau jari di atasnya untuk menggeser.
        </p>
      </div>
      <div ref={wadah} className="porto-rak mt-10 lg:mt-12">
        <RakBaju jumlah={terlihat ? Math.round(jumlah / perBaju) : 0} jenis={jenis} warna={disebut?.name || WARNA_JENIS[jenis]} tambahan={TANPA} logo />
      </div>
    </>
  );
}

export default function PortofolioDetailPage() {
  const { id } = useParams();
  // Data dari kartu yang diklik tampil lebih dulu, lalu diganti data terbaru dari server.
  const kiriman = useLocation().state?.portofolio;
  const [termuat, setTermuat] = useState(null);
  const [semua, setSemua] = useState([]);
  const [error, setError] = useState(null);
  const portofolio = [termuat, kiriman].find((item) => String(item?.id) === id);
  const urutan = semua.findIndex((item) => String(item.id) === id);
  const berikutnya = semua.length > 1 && urutan >= 0 ? semua[(urutan + 1) % semua.length] : null;
  const jenis = jenisProduk(portofolio?.kategori);
  const { items: daftarProduk } = useProduk();
  const produk = jenis && daftarProduk?.find((p) => jenisProduk(p.nama_layanan) === jenis);
  const estimasi = produk && portofolio.jumlah_produksi >= (produk.minimal_order || 24) && hitungEstimasi({
    produk, jenisBahan: produk.bahan?.[0]?.nama, bordir: [], jumlahEmblem: 0, sablonJenis: 'tidak', sablonPosisi: [], tambahan: [], totalPcs: portofolio.jumlah_produksi,
  });
  useJudul(error ? 'Portofolio tidak ditemukan' : portofolio?.judul, portofolio?.deskripsi_singkat);

  useEffect(() => {
    window.scrollTo(0, 0);
    let isMounted = true;
    async function loadData() {
      setError(null);
      try {
        const [detailRes, allRes] = await Promise.all([
          catalogService.getPortofolioDetail(id),
          catalogService.getPortofolio().catch(() => ({ data: [] })),
        ]);
        if (isMounted) {
          setTermuat(detailRes.data);
          setSemua(allRes.data || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Data portofolio hasil produksi tidak ditemukan.');
        }
      }
    }
    loadData();
    return () => { isMounted = false; };
  }, [id]);

  if (!portofolio && !error) {
    return (
      <MainLayout activePage="/portofolio" fullWidth>
        <div aria-busy="true" aria-label="Memuat portofolio" className="grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="h-[62svh] bg-slate-200 lg:col-span-7 lg:h-[calc(100svh-4.5rem)]" />
          <div className="mx-4 h-64 self-center rounded-lg bg-slate-200 lg:col-span-5 lg:ml-0 lg:mr-8" />
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout activePage="/portofolio">
        <div role="alert" className="max-w-xl py-10">
          <h1 className="font-display text-3xl font-bold tracking-tight text-slate-950">Proyek ini tidak bisa dibuka</h1>
          <p className="mt-3 text-base leading-relaxed text-slate-800">{error}</p>
          <Link to="/portofolio" className="tombol tombol-accent tombol-lg mt-6">Lihat semua portofolio</Link>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout activePage="/portofolio" fullWidth>
      <section key={id} className="porto-detail bg-white text-slate-950">
        <ProjectPhoto item={portofolio} />
        <div className="porto-isi porto-isi-detail min-w-0 break-words">
          <nav aria-label="Lokasi halaman">
            <ol className="flex flex-wrap items-center gap-x-2 text-sm text-slate-700">
              <li><Link to="/portofolio" className="inline-flex min-h-11 items-center underline-offset-4 hover:text-slate-950 hover:underline">Portofolio</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-semibold text-slate-950">{portofolio.judul}</li>
            </ol>
          </nav>
          <h1 className="kata-muat text-balance font-display text-3xl font-bold leading-[1.1] tracking-tight lg:text-[2.5rem] min-[1700px]:text-5xl"><Kata>{portofolio.judul}</Kata></h1>
          <p className="hero-rise text-base leading-relaxed text-slate-800 lg:text-lg" style={{ '--i': 1 }}>{portofolio.deskripsi_singkat}</p>
          <dl className="hero-rise space-y-3 text-base" style={{ '--i': 2 }}>
            {[
              ['Jumlah', quantity(portofolio)],
              ['Jenis', portofolio.kategori],
              ['Klien', portofolio.klien],
              ['Bahan', portofolio.bahan_terpakai],
              ['Teknik', portofolio.teknik_identitas],
            ].map(([label, value]) => value && (
              <div key={label} className="flex items-baseline gap-2">
                <dt className="text-slate-700">{label}</dt>
                <span aria-hidden="true" className="nota-titik" />
                <dd className="max-w-[70%] text-right font-bold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="hero-rise mt-1 flex flex-wrap items-center gap-3" style={{ '--i': 3 }}>
            <Link to={`/pesan?${new URLSearchParams({ kategori: portofolio.kategori || '' })}`} className="tombol tombol-accent tombol-lg">Pesan model serupa</Link>
            <a href={waLink('Halo CV Ristrich Garment, saya ingin berkonsultasi tentang ' + portofolio.judul)} target="_blank" rel="noopener noreferrer" className="tombol tombol-secondary tombol-lg gap-2">
              <IkonWhatsApp fontSize="small" aria-hidden="true" /> Tanya via WhatsApp
            </a>
            <BagikanTautan jenis="portofolio" id={portofolio.id} judul={portofolio.judul} />
          </div>
        </div>
      </section>

      {jenis && portofolio.jumlah_produksi > 0 && (
        <section aria-labelledby="rak-judul" className="overflow-clip bg-slate-100 py-20 text-slate-950 lg:py-28">
          <RakPesanan key={id} item={portofolio} jenis={jenis} />
          {estimasi && (
            <div className={`${WADAH} mt-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-5`}>
              <p className="text-base leading-relaxed lg:text-lg">
                Kalau dipesan sekarang, {quantity(portofolio)} {produk.nama_layanan} kira-kira
                <span className="block font-display text-4xl font-bold tracking-tight tabular-nums lg:text-5xl">{formatRupiah(estimasi.hargaSatuan)}<span className="text-lg font-semibold tracking-normal"> /pcs</span></span>
                <span className="mt-1 block text-base text-slate-700">Bahan {produk.bahan?.[0]?.nama || 'dasar'}, belum termasuk bordir dan sablon.</span>
              </p>
              <Link to={`/layanan/${produk.id}`} className="tombol tombol-primary tombol-lg">Atur bahan dan bordirnya</Link>
            </div>
          )}
        </section>
      )}

      {portofolio.foto_desain_url && (
        <section aria-labelledby="banding-judul" className="overflow-clip bg-white py-20 text-slate-950 lg:py-28">
          <div className={`${WADAH} grid items-center gap-8 lg:grid-cols-12 lg:gap-12`}>
            <div className="lg:col-span-4">
              <h2 id="banding-judul" className={JUDUL}><Kata>Dari desain ke hasil jadi</Kata></h2>
              <p className="muncul mt-4 text-base leading-relaxed text-slate-800 lg:text-lg">
                Geser garisnya untuk mencocokkan gambar desain yang disetujui pelanggan dengan pakaian yang kami kirim.
              </p>
            </div>
            <div className="lg:col-span-8">
              <BandingDesain key={portofolio.id} desain={portofolio.foto_desain_url} hasil={portofolio.gambar_url} judul={portofolio.judul} />
            </div>
          </div>
        </section>
      )}

      {berikutnya && (
        <section data-kartu-foto aria-labelledby="lanjut-judul" className="-mb-24 overflow-clip bg-slate-950 text-white">
          <TautanPortofolio item={berikutnya} className="porto-lanjut group focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-amber-400">
            <div className="penutup-teks self-center py-14 lg:py-24">
              <h2 id="lanjut-judul" className="kata-gulir">
                <span className="block text-lg font-semibold text-slate-300">Proyek berikutnya</span>
                <span className="mt-2 block font-display text-3xl font-bold leading-[1.1] tracking-tight lg:text-5xl"><Kata>{berikutnya.judul}</Kata></span>
              </h2>
              <p className="mt-6 flex items-center gap-4 text-lg font-semibold tabular-nums">
                {quantity(berikutnya)}
                <IkonPanahKanan aria-hidden="true" className="porto-panah text-amber-400" />
              </p>
            </div>
            <div className="penutup-foto paralaks h-64 overflow-clip md:h-auto">
              {berikutnya.gambar_url && <img src={fotoBesar(berikutnya.gambar_url)} alt="" loading="lazy" className="h-full w-full object-cover" />}
            </div>
          </TautanPortofolio>
        </section>
      )}
    </MainLayout>
  );
}
