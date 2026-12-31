import { useState } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import Kata from '../components/atoms/Kata';
import { IkonWhatsApp } from '../components/atoms/ikon';
import Busana, { WARNA_JENIS } from '../components/molecules/Busana';
import Tenunan from '../components/molecules/Tenunan';
import ProdukPeraga from '../components/organisms/ProdukPeraga';
import { formatRupiah } from '../constants/orderOptions';
import { waLink } from '../constants/kontak';
import { geserRel } from '../utils/keDepan';
import { useIngatGulir } from '../hooks/useIngatGulir';
import { useProduk } from '../hooks/useProduk';

const SEMUA = { label: 'Semua', test: () => true };
const FILTERS = [
  { label: 'Kemeja', jenis: 'kemeja', test: (n) => /kemeja|pdh|pdl/i.test(n) },
  { label: 'Polo', jenis: 'polo', test: (n) => /polo/i.test(n) },
  { label: 'Kaos', jenis: 'kaos', test: (n) => /kaos/i.test(n) },
  { label: 'Jaket', jenis: 'jaket', test: (n) => /jaket|hoodie|bomber|parka/i.test(n) },
  { label: 'Rompi', jenis: 'rompi', test: (n) => /wearpack|rompi/i.test(n) },
  { label: 'Jersey', jenis: 'jersey', test: (n) => /jersey/i.test(n) },
];

const PANDUAN_BAHAN = [
  {
    nama: 'Nagata Drill Japan', anyaman: 'drill', warna: '#C2A878',
    komposisi: '80% katun, 20% polyester',
    karakter: 'Tebal, permukaan halus, warna tidak cepat pudar setelah sering dicuci.',
    cocok: 'kemeja PDH dan PDL dinas',
  },
  {
    nama: 'Taipan Tropical', anyaman: 'polos', warna: '#1F2A44',
    komposisi: 'Terylene dan katun',
    karakter: 'Ringan dan jatuh, sirkulasi udaranya baik untuk cuaca panas.',
    cocok: 'seragam kantor, perbankan, dan BUMN',
  },
  {
    nama: 'Lacoste Pique CVC 24s', anyaman: 'pique', warna: '#6B1E2A',
    komposisi: 'Katun dan polyester, rajut pique',
    karakter: 'Anyaman sarang lebah, menyerap keringat, kerah tidak gampang melar.',
    cocok: 'polo kantor dan acara resmi',
  },
  {
    nama: 'Ribstop Tornado', anyaman: 'ribstop', warna: '#F2661B',
    komposisi: 'Anyaman kotak tahan robek',
    karakter: 'Sobekan kecil tidak merambat, kuat untuk kerja lapangan.',
    cocok: 'wearpack, rompi, dan seragam tambang',
  },
  {
    nama: 'Cotton Combed 24s / 30s', anyaman: 'rajut', warna: '#B8BCC2',
    komposisi: '100% katun',
    karakter: 'Lembut di kulit, permukaannya rata sehingga sablon menempel rapi.',
    cocok: 'kaos panitia, komunitas, dan merchandise',
  },
];

const WADAH = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const JUDUL = 'kata-gulir font-display text-3xl font-bold tracking-tight text-slate-950 lg:text-5xl lg:leading-[1.1]';

export default function LayananPage() {
  const { items, failed, refresh } = useProduk();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(SEMUA);

  const q = search.trim().toLowerCase();
  const cocok = (items || []).filter((item) =>
    !q || [item.nama_layanan, item.deskripsi, item.bahan_rekomendasi, ...(item.bahan || []).map((b) => b.nama)].some((v) => v?.toLowerCase().includes(q)));
  const hasil = cocok.filter((item) => filter.test(item.nama_layanan || ''));

  const ingatGulir = useIngatGulir('produk', Boolean(items));

  const resetFilter = () => {
    setSearch('');
    setFilter(SEMUA);
  };

  return (
    <MainLayout activePage="/layanan" fullWidth>
      <section aria-labelledby="katalog-judul" className="overflow-clip bg-slate-950 text-white">
        <div className={`${WADAH} grid gap-6 pb-8 pt-10 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-end lg:gap-12 lg:pb-10 lg:pt-14`}>
          <div>
            <h1 id="katalog-judul" className="kata-muat font-display text-4xl font-bold tracking-tight lg:text-7xl"><Kata>Produk & Harga</Kata></h1>
            <p className="hero-rise mt-3 max-w-2xl text-base leading-relaxed lg:text-lg" style={{ '--i': 1 }}>
              Pilih bahan dan warnanya, harga per pcs langsung berubah. Harga akhir tergantung bordir dan jumlah pesanan.
            </p>
          </div>
          <div className="hero-rise" style={{ '--i': 2 }}>
            <label htmlFor="cari-layanan" className="block text-sm font-semibold">Cari pakaian atau bahan</label>
            <div className="relative mt-1.5">
              <input id="cari-layanan" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Misal drill, polo, combed"
                className="h-12 w-full rounded-lg bg-white pl-4 pr-12 text-base text-slate-950 placeholder:text-slate-500 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-amber-400 [&::-webkit-search-cancel-button]:hidden" />
              {search && (
                <button type="button" onClick={() => setSearch('')} aria-label="Hapus pencarian" className="absolute right-0 top-0 h-12 w-12 text-xl text-slate-700 hover:text-slate-950">×</button>
              )}
            </div>
          </div>
        </div>

        <div role="group" aria-label="Saring jenis pakaian" className="gantung" data-pilih={filter !== SEMUA || undefined}>
          {FILTERS.map((f, i) => {
            const isi = cocok.filter((item) => f.test(item.nama_layanan || ''));
            const termurah = Math.min(...isi.map((item) => item.harga_dasar).filter(Boolean));
            const pilih = filter === f;
            return (
              <button key={f.label} type="button" aria-pressed={pilih} onClick={() => setFilter(pilih ? SEMUA : f)}
                data-kosong={(items && !isi.length) || undefined} className="gantung-baju" style={{ '--i': i }}>
                <span className="gantung-datang">
                  <span className="gantung-goyang">
                    <Busana jenis={f.jenis} warna={WARNA_JENIS[f.jenis]} gantungan viewBox="20 0 360 400" className="busana-gelap block w-full" />
                  </span>
                </span>
                <span className="mt-3 block text-base font-bold lg:text-lg">{f.label}</span>
                <span className="block min-h-6 whitespace-nowrap text-sm tabular-nums">{Number.isFinite(termurah) ? <><span className="max-lg:sr-only">mulai </span>{formatRupiah(termurah)}</> : items && 'tidak ada'}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section aria-label="Daftar produk" className="overflow-clip bg-white pt-6" aria-busy={!items && !failed}>
        <div className={WADAH}>
          <div className="flex min-h-11 flex-wrap items-center gap-x-5 text-base text-slate-950">
            <p aria-live="polite" className="font-semibold tabular-nums">
              {items && `${hasil.length} produk${filter !== SEMUA ? ` ${filter.label.toLowerCase()}` : ''}${q ? ` untuk "${search.trim()}"` : ''}`}
            </p>
            {(filter !== SEMUA || q) && (
              <button type="button" onClick={resetFilter} className="min-h-11 font-semibold underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-950">Tampilkan semua</button>
            )}
          </div>

          {failed ? (
            <div className="mt-6 max-w-xl">
              <h2 className="font-display text-2xl font-bold text-slate-950">Daftar produk belum bisa dimuat</h2>
              <p className="mt-2 text-base text-slate-800">Biasanya karena koneksi ke server terputus sebentar.</p>
              <button type="button" onClick={refresh} className="tombol tombol-primary tombol-md mt-5">Muat ulang</button>
            </div>
          ) : !items ? (
            <div className="mt-6 grid animate-pulse gap-6 motion-reduce:animate-none lg:grid-cols-12 lg:gap-12">
              <div className="h-80 rounded-lg bg-slate-200 lg:col-span-7 lg:h-[34rem]" />
              <div className="space-y-4 self-center lg:col-span-5">
                <div className="h-10 w-3/4 rounded bg-slate-200" /><div className="h-5 rounded bg-slate-100" /><div className="h-14 w-1/2 rounded bg-slate-200" /><div className="h-32 rounded bg-slate-100" />
              </div>
            </div>
          ) : hasil.length === 0 ? (
            <div className="mt-6 max-w-xl">
              <h2 className="font-display text-2xl font-bold text-slate-950">{q ? `Tidak ada yang cocok dengan "${search.trim()}"` : 'Belum ada produk di kategori ini'}</h2>
              <p className="mt-2 text-base leading-relaxed text-slate-800">
                Coba kata lain, atau tulis kebutuhan Anda di formulir pemesanan. Model di luar daftar ini tetap bisa dikerjakan.
              </p>
              <Link to="/pesan" className="tombol tombol-primary tombol-md mt-5">Buka formulir pemesanan</Link>
            </div>
          ) : null}
        </div>
        {hasil.length > 0 ? (
          <div className="rel mt-4" style={{ '--n': hasil.length - 1 }}>
            <ul className="rel-panggung" onFocus={geserRel} onClickCapture={ingatGulir}>
              {hasil.map((item, i) => <li key={item.id} className="peraga-rel" style={{ '--p': i }}><ProdukPeraga item={item} /></li>)}
            </ul>
          </div>
        ) : <div className="h-20" />}
      </section>

      <section aria-labelledby="bahan-judul" className="overflow-clip bg-slate-100 pb-20 pt-20 lg:pb-28 lg:pt-28">
        <div className={WADAH}>
          <h2 id="bahan-judul" className={JUDUL}><Kata>Bahan yang paling sering dipilih</Kata></h2>
          <p className="muncul mt-4 max-w-2xl text-base leading-relaxed text-slate-800 lg:text-lg">
            Belum yakin pilih yang mana? Sampel kain bisa dilihat langsung di workshop sebelum Anda memutuskan.
          </p>
          <ul className="gulungan mt-10 lg:mt-12">
            {PANDUAN_BAHAN.map((b, i) => (
              <li key={b.nama} className="gulungan-kain" style={{ '--i': i }}>
                <div className="gulungan-lembar"><Tenunan anyaman={b.anyaman} warna={b.warna} className="gulungan-tenun" /></div>
                <div className="min-w-0 lg:mt-5">
                  <h3 className="font-display text-lg font-bold leading-snug tracking-tight text-slate-950 lg:max-xl:min-h-[3.1rem]">{b.nama}</h3>
                  <p className="mt-1 text-sm font-semibold text-slate-700">{b.komposisi}</p>
                  <p className="mt-2 text-base leading-relaxed text-slate-800">{b.karakter} Cocok untuk {b.cocok}.</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="custom-judul" className="-mb-24 overflow-clip bg-amber-500 text-slate-950">
        <div className={`${WADAH} grid gap-8 pt-16 md:grid-cols-[minmax(0,1fr)_20rem] lg:grid-cols-[minmax(0,1fr)_26rem] lg:pt-20`}>
          <div className="self-center md:pb-20">
            <h2 id="custom-judul" className={JUDUL}><Kata>Modelnya belum ada di daftar?</Kata></h2>
            <p className="muncul mt-4 max-w-lg text-base leading-relaxed lg:text-lg">
              Kirim foto contoh atau pola sendiri. Scotchlite, furing, saku tambahan, dan kancing berlogo bisa dipilih di formulir.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link to="/pesan" className="tombol tombol-primary tombol-lg">Isi formulir pemesanan</Link>
              <a href={waLink('Halo CV Ristrich Garment, saya ingin konsultasi model seragam custom')} target="_blank" rel="noopener noreferrer" className="tombol tombol-terang tombol-lg gap-2">
                <IkonWhatsApp sx={{ fontSize: 20 }} aria-hidden="true" /> Tanya via WhatsApp
              </a>
            </div>
          </div>
          <Busana jenis="jaket" tahap={0} viewBox="20 0 360 280" className="sketsa mx-auto w-full max-w-sm" />
        </div>
      </section>
    </MainLayout>
  );
}
