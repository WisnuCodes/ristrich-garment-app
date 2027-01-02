import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import { useMediaQuery } from '@mui/material';
import MainLayout from '../components/templates/MainLayout';
import { ProjectPhoto, fotoBesar, quantity } from '../components/organisms/PortfolioGrid';
import HalamanGalat from '../components/organisms/HalamanGalat';
import Kata from '../components/atoms/Kata';
import TautanPortofolio from '../components/atoms/TautanPortofolio';
import { catalogService } from '../services/trackingService';
import { IkonJarum, IkonPanahKanan, IkonPanahKiri, IkonWhatsApp, jenisProduk } from '../components/atoms/ikon';
import BandingDesain from '../components/molecules/BandingDesain';
import BagikanTautan from '../components/molecules/BagikanTautan';
import RakBaju, { RakMasuk } from '../components/molecules/RakBaju';
import { WARNA_JENIS } from '../components/molecules/Busana';
import { FABRIC_COLORS, formatRupiah, hitungEstimasi } from '../constants/orderOptions';
import { useGulir } from '../hooks/useGulir';
import { useJudul } from '../hooks/useJudul';
import { useProduk } from '../hooks/useProduk';
import { waLink } from '../constants/kontak';
import Button from '../components/atoms/Button';

const WADAH = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const JUDUL = 'kata-gulir font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]';
const TANPA = [];

/** Kelim gelap di tepi atas bagian. Jarumnya menjahit ke kanan selama bagian itu naik. */
function Kelim() {
  return <span aria-hidden="true" className="porto-tepi"><i /><b><IkonJarum /></b></span>;
}

/** Label kain berisi data produksi. Tepinya dijahit keliling saat halaman dibuka. */
function LabelProyek({ baris }) {
  const id = useId();
  return (
    <div className="porto-label">
      <svg aria-hidden="true" className="label-tepi">
        <mask id={id} maskUnits="userSpaceOnUse" x="-10" y="-10" width="2000" height="2000">
          <rect width="100%" height="100%" rx="4" pathLength="1" className="label-jadi" />
        </mask>
        <rect width="100%" height="100%" rx="4" className="label-jahitan" mask={`url(#${id})`} />
      </svg>
      <span aria-hidden="true" className="label-ujung"><IkonJarum /></span>
      <dl>
        {baris.map(([label, nilai]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{nilai}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Foto dan keterangan proyek. Di layar lebar, scroll melebarkan fotonya sampai memenuhi layar sementara keterangannya keluar ke kanan. */
function Pembuka({ item, urutan, semua }) {
  const bagian = useRef(null);
  const isi = useRef(null);
  const lebar = useGulir('(min-width: 1024px) and (min-height: 35rem)');
  const [muat, setMuat] = useState(true);
  const melebar = lebar && muat;
  const tetangga = (geser) => semua[(urutan + geser + semua.length) % semua.length];

  // Keterangan yang lebih tinggi dari layar tidak boleh ikut dipasang diam, bagian bawahnya tidak akan terbaca.
  useLayoutEffect(() => {
    const ukur = () => setMuat(isi.current.scrollHeight <= window.innerHeight - bagian.current.parentElement.offsetTop);
    const pengamat = new ResizeObserver(ukur);
    pengamat.observe(isi.current);
    window.addEventListener('resize', ukur);
    return () => {
      pengamat.disconnect();
      window.removeEventListener('resize', ukur);
    };
  }, []);

  const fokus = (e) => {
    if (melebar && window.scrollY > 0 && e.currentTarget.contains(e.target) && e.target.matches(':focus-visible')) window.scrollTo({ top: 0, behavior: 'instant' });
  };

  return (
    <section ref={bagian} data-kartu-foto data-melebar={melebar || undefined} onFocus={fokus} className="porto-detail bg-white text-slate-950">
      <ProjectPhoto item={item} />
      <div ref={isi} className="porto-isi porto-isi-detail min-w-0 break-words">
        <nav aria-label="Navigasi portofolio" className="flex items-center justify-between gap-3 text-base">
          <Link to="/portofolio" className="group -ml-1 inline-flex min-h-11 items-center gap-2 px-1 font-semibold text-slate-700 hover:text-slate-950">
            <IkonPanahKiri fontSize="small" aria-hidden="true" className="porto-balik" />Semua portofolio
          </Link>
          {semua.length > 1 && urutan >= 0 && (
            <div className="flex items-center gap-1">
              <TautanPortofolio item={tetangga(-1)} aria-label={`Proyek sebelumnya: ${tetangga(-1).judul}`} className="porto-arah"><IkonPanahKiri fontSize="small" /></TautanPortofolio>
              <span className="min-w-12 text-center font-semibold tabular-nums">{urutan + 1} / {semua.length}</span>
              <TautanPortofolio item={tetangga(1)} aria-label={`Proyek berikutnya: ${tetangga(1).judul}`} className="porto-arah"><IkonPanahKanan fontSize="small" /></TautanPortofolio>
            </div>
          )}
        </nav>
        <h1 className="kata-muat text-balance font-display text-3xl font-bold leading-[1.1] tracking-tight lg:text-[2.5rem] min-[1700px]:text-5xl"><Kata>{item.judul}</Kata></h1>
        <p className="hero-rise max-w-prose text-base leading-relaxed text-slate-800 lg:text-lg" style={{ '--i': 1 }}>{item.deskripsi_singkat}</p>
        <LabelProyek baris={[
          ['Jumlah', quantity(item)],
          ['Jenis', item.kategori],
          ['Klien', item.klien],
          ['Bahan', item.bahan_terpakai],
          ['Teknik', item.teknik_identitas],
        ].filter(([, nilai]) => nilai)} />
        <div className="hero-rise flex flex-wrap items-center gap-3" style={{ '--i': 5 }}>
          <Button as={Link} to={`/pesan?${new URLSearchParams({ kategori: item.kategori || '' })}`} variant="accent" size="lg">Pesan model serupa</Button>
          <a href={waLink('Halo CV Ristrich Garment, saya ingin berkonsultasi tentang ' + item.judul)} target="_blank" rel="noopener noreferrer" className="tombol tombol-secondary tombol-lg gap-2">
            <IkonWhatsApp fontSize="small" aria-hidden="true" /> Tanya via WhatsApp
          </a>
          <BagikanTautan jenis="portofolio" id={item.id} judul={item.judul} />
        </div>
      </div>
    </section>
  );
}

/** Bagian gulir yang dipakai untuk menambah baju, sisanya diam supaya rak penuhnya sempat dilihat. */
const PENUH = 0.82;

/** Rak berawal dari satu baju besar. Scroll menambah bajunya sampai sebanyak pesanannya, dan tiap baju mengecil supaya semuanya muat. */
function RakPesanan({ item, jenis }) {
  const bagian = useRef(null);
  const gulir = useGulir();
  const jumlah = item.jumlah_produksi;
  // Lebih banyak dari ini, bajunya mengecil jadi titik. Satu baju lalu mewakili beberapa pcs.
  const batasBaju = useMediaQuery('(min-width: 1024px)', { noSsr: true }) ? 600 : 240;
  const perBaju = Math.ceil(jumlah / batasBaju);
  const penuh = Math.round(jumlah / perBaju);
  const [isi, setIsi] = useState(1);
  const disebut = FABRIC_COLORS.find((c) => item.deskripsi_singkat?.toLowerCase().includes(`warna ${c.name.toLowerCase()}`));
  const rak = { jenis, warna: disebut?.name || WARNA_JENIS[jenis], tambahan: TANPA, logo: true };

  useEffect(() => {
    if (!gulir) return undefined;
    const hitung = () => {
      const kotak = bagian.current.getBoundingClientRect();
      const maju = Math.min(1, Math.max(0, -kotak.top / (kotak.height - window.innerHeight) / PENUH));
      // Berlipat ganda, bukan bertambah rata: satu baju tambahan berarti besar di awal dan tidak terasa di akhir.
      setIsi(Math.round(penuh ** maju));
    };
    hitung();
    window.addEventListener('scroll', hitung, { passive: true });
    window.addEventListener('resize', hitung);
    return () => {
      window.removeEventListener('scroll', hitung);
      window.removeEventListener('resize', hitung);
    };
  }, [gulir, penuh]);

  const tampil = !gulir || isi === penuh ? jumlah : isi * perBaju;

  return (
    <section ref={bagian} aria-labelledby="rak-judul" data-gulir={gulir || undefined} className="porto-hitung bg-slate-100 text-slate-950">
      <Kelim />
      <div className="porto-hitung-panggung">
        <div className={`${WADAH} w-full`}>
          <h2 id="rak-judul" className="font-display font-bold tracking-tight">
            <span className="sr-only">{quantity(item)} dalam satu pesanan</span>
            <span aria-hidden="true" className="flex flex-wrap items-baseline gap-x-5">
              <span className="porto-angka tabular-nums">{tampil.toLocaleString('id-ID')}<small> pcs</small></span>
              <span className="text-2xl lg:text-4xl">dari satu pesanan</span>
            </span>
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed lg:text-lg">
            {perBaju === 1 ? 'Satu baju di rak sama dengan satu baju pesanan.' : `Satu baju di rak mewakili ${perBaju.toLocaleString('id-ID')} pcs.`} Sentuh atau arahkan kursor untuk menggesernya.
          </p>
        </div>
        <div className="porto-rak">
          {gulir ? <RakBaju jumlah={isi} {...rak} /> : <RakMasuk jumlah={penuh} {...rak} />}
        </div>
      </div>
    </section>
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
  useJudul(error ? (error === '404' ? 'Portofolio tidak ditemukan' : 'Portofolio belum bisa dimuat') : portofolio?.judul, portofolio?.deskripsi_singkat);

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
          setError(err.response?.status === 404 ? '404' : 'putus');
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
        <HalamanGalat
          kode={error}
          judul={error === '404' ? 'Proyek ini tidak ditemukan' : 'Proyek ini belum bisa dimuat'}
          aksi={<>
            {error === 'putus' && <button type="button" onClick={() => window.location.reload()} className="tombol tombol-primary tombol-lg">Muat ulang</button>}
            <Link to="/portofolio" className={`tombol tombol-lg tombol-${error === '404' ? 'primary' : 'secondary'}`}>Lihat semua portofolio</Link>
          </>}
        >
          {error === '404'
            ? 'Mungkin sudah dihapus atau tautannya salah ketik. Hasil produksi lainnya ada di Portofolio.'
            : 'Koneksi ke server terputus. Coba muat ulang beberapa saat lagi.'}
        </HalamanGalat>
      </MainLayout>
    );
  }

  return (
    <MainLayout activePage="/portofolio" fullWidth>
      <div key={id} className="porto-kisah">
        <Pembuka item={portofolio} urutan={urutan} semua={semua} />
        {jenis && portofolio.jumlah_produksi > 0 && <RakPesanan item={portofolio} jenis={jenis} />}
      </div>

      {estimasi && (
        <section aria-labelledby="harga-judul" className="overflow-clip bg-white py-20 text-slate-950 lg:py-28">
          <div className={`${WADAH} grid items-center gap-10 lg:grid-cols-12 lg:gap-16`}>
            <div className="lg:col-span-6">
              <h2 id="harga-judul" className={JUDUL}><Kata>Kalau dipesan sekarang</Kata></h2>
              <p className="muncul mt-4 max-w-prose text-base leading-relaxed text-slate-800 lg:text-lg">
                Perkiraan untuk {quantity(portofolio)} {produk.nama_layanan} dengan bahan {produk.bahan?.[0]?.nama || 'dasar'}. Bordir dan sablon belum termasuk.
              </p>
              <Button as={Link} to={`/layanan/${produk.id}`} variant="primary" size="lg" className="muncul mt-8">Atur bahan dan bordirnya</Button>
            </div>
            <div className="porto-harga lg:col-span-6">
              <span aria-hidden="true" className="porto-harga-jahit" />
              <p className="font-display text-5xl font-bold tracking-tight tabular-nums sm:text-6xl xl:text-7xl">{formatRupiah(estimasi.hargaSatuan)}<span className="text-xl font-semibold tracking-normal"> /pcs</span></p>
              <dl className="mt-6 space-y-3 text-base lg:text-lg">
                {[
                  ['Jumlah', quantity(portofolio)],
                  ['Total', formatRupiah(estimasi.total)],
                ].map(([label, nilai]) => (
                  <div key={label} className="flex items-baseline gap-2">
                    <dt>{label}</dt>
                    <span aria-hidden="true" className="porto-harga-titik" />
                    <dd className="font-bold tabular-nums">{nilai}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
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
        <section key={berikutnya.id} data-kartu-foto aria-labelledby="lanjut-judul" className="porto-sambung -mb-24 bg-slate-950 text-white">
          <Kelim />
          <TautanPortofolio item={berikutnya} className="porto-lanjut group focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-amber-400">
            <div className="porto-lanjut-foto paralaks bg-slate-800">
              {berikutnya.gambar_url && <img src={fotoBesar(berikutnya.gambar_url)} alt="" fetchpriority="low" className="h-full w-full object-cover" />}
              <span aria-hidden="true" className="porto-jahit" />
            </div>
            <div className="porto-isi">
              <h2 id="lanjut-judul" className="kata-gulir font-display text-3xl font-bold leading-[1.1] tracking-tight lg:text-5xl"><Kata>{berikutnya.judul}</Kata></h2>
              <p className="muncul text-lg tabular-nums text-slate-200 lg:text-xl">{[quantity(berikutnya), berikutnya.kategori].filter(Boolean).join(', ')}</p>
              <p className="muncul flex items-center gap-3 text-base font-semibold lg:text-lg">
                Buka proyek berikutnya <IkonPanahKanan aria-hidden="true" className="porto-panah text-amber-400" />
              </p>
            </div>
          </TautanPortofolio>
        </section>
      )}
    </MainLayout>
  );
}
