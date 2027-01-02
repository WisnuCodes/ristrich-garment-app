import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import Kata from '../components/atoms/Kata';
import { IkonTutup, IkonWhatsApp } from '../components/atoms/ikon';
import Busana, { WARNA_JENIS } from '../components/molecules/Busana';
import { gayaKain } from '../components/molecules/AdeganLacak';
import Tenunan, { anyamanKain } from '../components/molecules/Tenunan';
import MejaKain from '../components/organisms/MejaKain';
import ProdukPeraga from '../components/organisms/ProdukPeraga';
import { formatRupiah } from '../constants/orderOptions';
import { waLink } from '../constants/kontak';
import { LANGKAH, geserRel, kePeraga } from '../utils/keDepan';
import { useGulir } from '../hooks/useGulir';
import { useIngatGulir } from '../hooks/useIngatGulir';
import { useProduk } from '../hooks/useProduk';
import Button from '../components/atoms/Button';

const JENIS = [
  { label: 'Kemeja', jenis: 'kemeja', test: (n) => /kemeja|pdh|pdl/i.test(n) },
  { label: 'Polo', jenis: 'polo', test: (n) => /polo/i.test(n) },
  { label: 'Kaos', jenis: 'kaos', test: (n) => /kaos/i.test(n) },
  { label: 'Jaket', jenis: 'jaket', test: (n) => /jaket|hoodie|bomber|parka/i.test(n) },
  { label: 'Rompi', jenis: 'rompi', test: (n) => /wearpack|rompi/i.test(n) },
  { label: 'Jersey', jenis: 'jersey', test: (n) => /jersey/i.test(n) },
];

const urutJenis = (item) => {
  const i = JENIS.findIndex((j) => j.test(item.nama_layanan || ''));
  return i < 0 ? JENIS.length : i;
};

const WADAH = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const JUDUL = 'kata-gulir font-display text-3xl font-bold tracking-tight text-slate-950 lg:text-5xl lg:leading-[1.1]';

/** Produk berjejer di satu rel. Di layar lebar, scroll menggeser relnya dan daftar di lantai menunjukkan posisinya. */
function Rel({ items, panggung, onClickCapture }) {
  const bergeser = useGulir('(min-width: 1280px) and (min-height: 42rem)');
  const [aktif, setAktif] = useState(0);

  useEffect(() => {
    if (!bergeser) return undefined;
    const hitung = () => {
      const maju = -panggung.current.parentElement.getBoundingClientRect().top / window.innerHeight;
      setAktif(Math.min(items.length - 1, Math.max(0, Math.floor((maju + 0.6) / LANGKAH))));
    };
    hitung();
    window.addEventListener('scroll', hitung, { passive: true });
    window.addEventListener('resize', hitung);
    return () => {
      window.removeEventListener('scroll', hitung);
      window.removeEventListener('resize', hitung);
    };
  }, [bergeser, items.length, panggung]);

  return (
    <div className="rel" style={{ '--n': items.length - 1 }}>
      <ul ref={panggung} className="rel-panggung" onFocus={geserRel} onClickCapture={onClickCapture}>
        {items.map((item, i) => <li key={item.id} className="peraga-rel" style={{ '--p': i }}><ProdukPeraga item={item} /></li>)}
      </ul>
      {bergeser && items.length > 1 && (
        <nav aria-label="Pilih produk" className="rel-pilih">
          <div>
            {items.map((item, i) => (
              <button key={item.id} type="button" title={item.nama_layanan} aria-current={i === aktif ? 'true' : undefined} onClick={() => kePeraga(panggung.current, i)}>
                {JENIS[urutJenis(item)]?.label || item.nama_layanan.split(' ')[0]}
              </button>
            ))}
          </div>
        </nav>
      )}
    </div>
  );
}

export default function LayananPage() {
  const { items, failed, refresh } = useProduk();
  const [search, setSearch] = useState('');
  const panggung = useRef(null);
  const daftar = useRef(null);

  const q = search.trim().toLowerCase();
  const hasil = (items || []).filter((item) =>
    !q || [item.nama_layanan, item.deskripsi, item.bahan_rekomendasi, ...(item.bahan || []).map((b) => b.nama)].some((v) => v?.toLowerCase().includes(q)))
    .sort((a, b) => urutJenis(a) - urutJenis(b));

  const ingatGulir = useIngatGulir('produk', Boolean(items));

  const lihatHasil = (e) => {
    e.preventDefault();
    if (hasil.length) kePeraga(panggung.current, 0);
    else daftar.current.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <MainLayout activePage="/layanan" fullWidth>
      <section aria-labelledby="katalog-judul" className="etalase overflow-clip bg-slate-950 text-white">
        <div className={`${WADAH} grid w-full gap-5 pb-7 pt-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-end lg:gap-12 lg:pb-8 lg:pt-10`}>
          <div>
            <h1 id="katalog-judul" className="kata-muat font-display text-4xl font-bold leading-[1.1] tracking-tight lg:text-7xl"><Kata>Produk & Harga</Kata></h1>
            <p className="hero-rise mt-2 max-w-2xl text-base leading-relaxed lg:text-lg" style={{ '--i': 1 }}>
              Pilih pakaiannya, lalu coba bahan dan warnanya. Harga per pcs langsung berubah mengikuti pilihan Anda.
            </p>
          </div>
          <form role="search" onSubmit={lihatHasil} className="hero-rise" style={{ '--i': 2 }}>
            <div className="flex items-baseline justify-between gap-4 text-sm font-semibold">
              <label htmlFor="cari-layanan">Cari pakaian atau bahan</label>
              <p aria-live="polite" className="tabular-nums text-amber-400">{items && q && `${hasil.length} produk cocok`}</p>
            </div>
            <div className="mt-1.5 flex gap-2">
              <div className="relative min-w-0 flex-1">
                <input id="cari-layanan" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Misal drill, polo, combed"
                  className="h-[3.25rem] w-full rounded-lg bg-white pl-4 pr-12 text-base text-slate-950 placeholder:text-slate-500 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-amber-400 [&::-webkit-search-cancel-button]:hidden" />
                {search && (
                  <button type="button" onClick={() => setSearch('')} aria-label="Hapus pencarian" className="absolute right-0 top-0 grid h-[3.25rem] w-12 place-items-center text-slate-700 hover:text-slate-950"><IkonTutup fontSize="small" /></button>
                )}
              </div>
              <button type="submit" className="tombol tombol-accent tombol-lg">Cari</button>
            </div>
          </form>
        </div>

        <ul className="gantung">
          {JENIS.map((j, i) => {
            const isi = hasil.filter((item) => JENIS[urutJenis(item)] === j);
            const termurah = Math.min(...isi.map((item) => item.harga_dasar).filter(Boolean));
            return (
              <li key={j.label}>
                <button type="button" disabled={!isi.length} data-kosong={(items && !isi.length) || undefined} onClick={() => kePeraga(panggung.current, hasil.indexOf(isi[0]))}
                  className="gantung-baju" style={{ '--i': i, ...gayaKain(WARNA_JENIS[j.jenis]) }}>
                  <span aria-hidden="true" className="gantung-latar" />
                  <span className="gantung-datang">
                    <span className="gantung-goyang">
                      <Busana jenis={j.jenis} warna={WARNA_JENIS[j.jenis]} gantungan viewBox="20 0 360 400" preserveAspectRatio="xMidYMin meet" className="busana-gelap block h-full w-full" />
                    </span>
                  </span>
                  <span className="gantung-nama">
                    <span className="block font-display text-lg font-bold tracking-tight lg:text-2xl">{j.label}</span>
                    <span className="block min-h-6 whitespace-nowrap text-sm tabular-nums lg:text-base">{Number.isFinite(termurah) ? <><span className="max-lg:sr-only">mulai </span>{formatRupiah(termurah)}</> : items && 'tidak ada'}</span>
                  </span>
                  <span aria-hidden="true" className="gantung-lantai"><Tenunan anyaman={anyamanKain(isi[0]?.bahan?.[0]?.nama)} warna="var(--kain)" className="h-full w-full" /></span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section ref={daftar} aria-label="Daftar produk" className="scroll-mt-16 overflow-clip bg-white" aria-busy={!items && !failed}>
        {!hasil.length && <div className={`${WADAH} pb-20 pt-10`}>
          {failed ? (
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-bold text-slate-950">Daftar produk belum bisa dimuat</h2>
              <p className="mt-2 text-base text-slate-800">Biasanya karena koneksi ke server terputus sebentar.</p>
              <button type="button" onClick={refresh} className="tombol tombol-primary tombol-md mt-5">Muat ulang</button>
            </div>
          ) : !items ? (
            <div className="grid animate-pulse gap-6 motion-reduce:animate-none lg:grid-cols-12 lg:gap-12">
              <div className="h-80 rounded-lg bg-slate-200 lg:col-span-7 lg:h-[34rem]" />
              <div className="space-y-4 self-center lg:col-span-5">
                <div className="h-10 w-3/4 rounded bg-slate-200" /><div className="h-5 rounded bg-slate-100" /><div className="h-14 w-1/2 rounded bg-slate-200" /><div className="h-32 rounded bg-slate-100" />
              </div>
            </div>
          ) : (
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-bold text-slate-950">{q ? `Tidak ada yang cocok dengan "${search.trim()}"` : 'Belum ada produk'}</h2>
              <p className="mt-2 text-base leading-relaxed text-slate-800">
                Coba kata lain, atau tulis kebutuhan Anda di formulir pemesanan. Model di luar daftar ini tetap bisa dikerjakan.
              </p>
              <Button as={Link} to="/pesan" variant="primary" size="md" className="mt-5">Buka formulir pemesanan</Button>
            </div>
          )}
        </div>}
        {hasil.length > 0 && <Rel items={hasil} panggung={panggung} onClickCapture={ingatGulir} />}
      </section>

      <MejaKain />

      <section aria-labelledby="custom-judul" className="-mb-24 overflow-clip bg-amber-500 text-slate-950">
        <div className={`${WADAH} grid gap-8 pt-16 md:grid-cols-[minmax(0,1fr)_20rem] lg:grid-cols-[minmax(0,1fr)_26rem] lg:pt-20`}>
          <div className="self-center md:pb-20">
            <h2 id="custom-judul" className={JUDUL}><Kata>Modelnya belum ada di daftar?</Kata></h2>
            <p className="muncul mt-4 max-w-lg text-base leading-relaxed lg:text-lg">
              Kirim foto contoh atau pola sendiri. Scotchlite, furing, saku tambahan, dan kancing berlogo bisa dipilih di formulir.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button as={Link} to="/pesan" variant="primary" size="lg">Isi formulir pemesanan</Button>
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
