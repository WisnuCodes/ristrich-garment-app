import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import { catalogService } from '../services/trackingService';
import { formatRupiah } from '../constants/orderOptions';
import { IkonProduk, IkonWhatsApp } from '../components/atoms/ikon';
import { waLink } from '../constants/kontak';

const FILTERS = [
  { label: 'Semua', test: () => true },
  { label: 'Kemeja PDH & PDL', test: (n) => /kemeja|pdh|pdl/i.test(n) },
  { label: 'Polo', test: (n) => /polo/i.test(n) },
  { label: 'Wearpack & rompi', test: (n) => /wearpack|rompi/i.test(n) },
  { label: 'Jaket & hoodie', test: (n) => /jaket|hoodie|bomber|parka/i.test(n) },
  { label: 'Kaos & jersey', test: (n) => /kaos|jersey/i.test(n) },
];

const PANDUAN_BAHAN = [
  {
    nama: 'Nagata Drill Japan',
    komposisi: '80% katun, 20% polyester',
    karakter: 'Tebal, permukaan halus, warna tidak cepat pudar setelah sering dicuci.',
    cocok: 'kemeja PDH dan PDL dinas',
  },
  {
    nama: 'Taipan Tropical',
    komposisi: 'Terylene dan katun',
    karakter: 'Ringan dan jatuh, sirkulasi udaranya baik untuk cuaca panas.',
    cocok: 'seragam kantor, perbankan, dan BUMN',
  },
  {
    nama: 'Lacoste Pique CVC 24s',
    komposisi: 'Katun dan polyester, rajut pique',
    karakter: 'Anyaman sarang lebah, menyerap keringat, kerah tidak gampang melar.',
    cocok: 'polo kantor dan acara resmi',
  },
  {
    nama: 'Ribstop Tornado',
    komposisi: 'Anyaman kotak tahan robek',
    karakter: 'Sobekan kecil tidak merambat, kuat untuk kerja lapangan.',
    cocok: 'wearpack, rompi, dan seragam tambang',
  },
  {
    nama: 'Cotton Combed 24s / 30s',
    komposisi: '100% katun',
    karakter: 'Lembut di kulit, permukaannya rata sehingga sablon menempel rapi.',
    cocok: 'kaos panitia, komunitas, dan merchandise',
  },
];

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop&q=80';

function LayananCard({ item }) {
  const harga = item.harga_dasar;
  const pesanHref = `/pesan?kategori=${encodeURIComponent(item.nama_layanan)}`;

  return (
    <article className="group grid grid-cols-1 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] bg-white rounded-lg overflow-hidden">
      <Link to={`/layanan/${item.id}`} tabIndex={-1} aria-hidden="true" className="block bg-slate-200">
        <img
          src={item.gambar_url || FALLBACK_IMG}
          alt=""
          width="400"
          height="300"
          loading="lazy"
          className="w-full h-full aspect-[4/3] sm:aspect-auto object-cover"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = FALLBACK_IMG;
          }}
        />
      </Link>

      <div className="flex flex-col p-5 sm:p-6">
        <h2 className="text-lg font-bold text-slate-900 leading-snug tracking-tight">
          <Link to={`/layanan/${item.id}`} className="hover:underline underline-offset-4 decoration-2 decoration-amber-500">
            {item.nama_layanan}
          </Link>
        </h2>
        {item.deskripsi && (
          <p className="mt-1.5 text-sm text-slate-600 leading-relaxed line-clamp-2">{item.deskripsi}</p>
        )}

        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
          {harga && (
            <>
              <dt className="text-slate-600">Harga dasar</dt>
              <dd className="font-semibold text-slate-900 tabular-nums">mulai {formatRupiah(harga)}/pcs</dd>
            </>
          )}
          <dt className="text-slate-600">Minimal order</dt>
          <dd className="text-slate-900 tabular-nums">{item.minimal_order || 24} pcs</dd>
          {item.estimasi_hari && (
            <>
              <dt className="text-slate-600">Pengerjaan</dt>
              <dd className="text-slate-900 tabular-nums">sekitar {item.estimasi_hari} hari kerja</dd>
            </>
          )}
          {item.bahan_rekomendasi && (
            <>
              <dt className="text-slate-600">Bahan</dt>
              <dd className="text-slate-900 line-clamp-2">{item.bahan_rekomendasi}</dd>
            </>
          )}
        </dl>

        <div className="mt-auto pt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link
            to={pesanHref}
            className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-md bg-amber-500 text-sm font-bold text-slate-900 hover:bg-amber-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            Pesan {item.nama_layanan.split(' ')[0].toLowerCase()}
          </Link>
          <Link
            to={`/layanan/${item.id}`}
            className="inline-flex items-center min-h-[44px] text-sm font-semibold text-slate-700 underline underline-offset-4 hover:text-slate-950"
          >
            Spesifikasi lengkap
          </Link>
        </div>
      </div>
    </article>
  );
}

function CardSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[2fr_3fr] bg-white rounded-lg overflow-hidden animate-pulse motion-reduce:animate-none">
      <div className="aspect-[4/3] sm:aspect-auto sm:min-h-[260px] bg-slate-200" />
      <div className="p-6 space-y-3">
        <div className="h-5 w-3/4 bg-slate-200 rounded" />
        <div className="h-4 w-full bg-slate-100 rounded" />
        <div className="h-4 w-2/3 bg-slate-100 rounded" />
        <div className="h-11 w-32 bg-slate-200 rounded mt-6" />
      </div>
    </div>
  );
}

export default function LayananPage() {
  const [layananList, setLayananList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState(FILTERS[0].label);

  const fetchLayanan = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const res = await catalogService.getLayanan();
      if (!signal?.cancelled) setLayananList(res.data || []);
    } catch (err) {
      if (!signal?.cancelled) setError(err.response?.data?.message || 'Daftar produk belum bisa dimuat.');
    } finally {
      if (!signal?.cancelled) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const signal = { cancelled: false };
    fetchLayanan(signal);
    return () => { signal.cancelled = true; };
  }, [fetchLayanan]);

  const q = search.trim().toLowerCase();
  const cocokCari = (item) =>
    !q ||
    [item.nama_layanan, item.deskripsi, item.bahan_rekomendasi].some((v) => v?.toLowerCase().includes(q));

  const aktif = FILTERS.find((f) => f.label === filter);
  const hasil = layananList.filter((item) => cocokCari(item) && aktif.test(item.nama_layanan || ''));

  const resetFilter = () => {
    setSearch('');
    setFilter(FILTERS[0].label);
  };

  return (
    <MainLayout activePage="/layanan">
      <div className="pt-6 pb-4 space-y-20">
        <section aria-labelledby="katalog-judul">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
            <div className="max-w-2xl">
              <h1 id="katalog-judul" className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight font-display">
                Produk &amp; Harga
              </h1>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                Jenis pakaian yang rutin kami jahit, lengkap dengan harga dasar, minimal order, dan bahan
                yang biasa dipakai. Harga akhir tergantung bahan, bordir, dan jumlah pesanan.
              </p>
            </div>

            <div className="w-full lg:w-80 shrink-0">
              <label htmlFor="cari-layanan" className="block text-sm font-semibold text-slate-900 mb-1.5">
                Cari pakaian atau bahan
              </label>
              <div className="relative">
                <input
                  id="cari-layanan"
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Misal drill, polo, combed"
                  className="w-full h-11 rounded-md border border-slate-300 bg-white pl-3 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent [&::-webkit-search-cancel-button]:hidden"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Hapus pencarian"
                    className="absolute right-0 top-0 w-11 h-11 text-lg text-slate-500 hover:text-slate-900"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          </div>

          <div
            role="group"
            aria-label="Saring jenis pakaian"
            className="mt-8 -mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]"
          >
            {FILTERS.map((f) => {
              const on = filter === f.label;
              const jumlah = layananList.filter((item) => cocokCari(item) && f.test(item.nama_layanan || '')).length;
              return (
                <button
                  key={f.label}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(f.label)}
                  className={`shrink-0 inline-flex items-center gap-2 min-h-[44px] px-4 rounded-md text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${
                    on ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {f.label !== 'Semua' && <IkonProduk nama={f.label} fontSize="small" />}
                  {f.label}
                  {!loading && (
                    <span className={`tabular-nums text-xs ${on ? 'text-slate-300' : 'text-slate-500'}`}>{jumlah}</span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-8" aria-live="polite" aria-busy={loading}>
            {loading ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {[0, 1, 2, 3].map((i) => <CardSkeleton key={i} />)}
              </div>
            ) : error ? (
              <div className="rounded-lg bg-white p-8 max-w-xl">
                <h2 className="text-lg font-bold text-slate-900">Daftar produk belum bisa dimuat</h2>
                <p className="mt-1 text-sm text-slate-600">{error} Biasanya karena koneksi ke server terputus sebentar.</p>
                <button
                  type="button"
                  onClick={() => fetchLayanan()}
                  className="mt-5 inline-flex items-center min-h-[44px] px-4 rounded-md bg-slate-900 text-sm font-semibold text-white hover:bg-slate-700"
                >
                  Muat ulang
                </button>
              </div>
            ) : hasil.length === 0 ? (
              <div className="rounded-lg bg-white p-8 max-w-xl">
                <h2 className="text-lg font-bold text-slate-900">
                  {q ? `Tidak ada yang cocok dengan "${search.trim()}"` : 'Belum ada produk di kategori ini'}
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Coba kata lain, atau tulis kebutuhan Anda langsung di formulir pemesanan. Model di luar daftar ini
                  tetap bisa dikerjakan.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={resetFilter}
                    className="inline-flex items-center min-h-[44px] px-4 rounded-md bg-slate-900 text-sm font-semibold text-white hover:bg-slate-700"
                  >
                    Tampilkan semua
                  </button>
                  <Link
                    to="/pesan"
                    className="inline-flex items-center min-h-[44px] px-2 text-sm font-semibold text-slate-700 underline underline-offset-4 hover:text-slate-950"
                  >
                    Buka formulir pemesanan
                  </Link>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {hasil.map((item) => <LayananCard key={item.id} item={item} />)}
              </div>
            )}
          </div>
        </section>

        <section aria-labelledby="bahan-judul" className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)] gap-8 lg:gap-16">
          <div>
            <h2 id="bahan-judul" className="text-2xl font-bold text-slate-900 tracking-tight">
              Bahan yang paling sering dipilih
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-sm">
              Belum yakin pilih yang mana? Sampel kain bisa dilihat langsung di workshop sebelum Anda memutuskan.
            </p>
          </div>

          <dl className="space-y-2">
            {PANDUAN_BAHAN.map((b) => (
              <div key={b.nama} className="grid grid-cols-1 md:grid-cols-[12rem_minmax(0,1fr)] gap-x-8 gap-y-1 px-5 py-4 rounded-md odd:bg-white">
                <dt>
                  <span className="block text-base font-bold text-slate-900">{b.nama}</span>
                  <span className="block text-xs text-slate-600 mt-0.5">{b.komposisi}</span>
                </dt>
                <dd className="text-sm text-slate-700 leading-relaxed">
                  {b.karakter}
                  <span className="block mt-1 text-slate-600">Cocok untuk {b.cocok}.</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="custom-judul" className="bg-slate-900 text-white rounded-lg px-6 py-10 sm:px-10 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] gap-8 md:items-center">
          <div className="max-w-xl">
            <h2 id="custom-judul" className="text-2xl sm:text-3xl font-bold tracking-tight">
              Modelnya belum ada di daftar?
            </h2>
            <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
              Kirim foto contoh atau pola sendiri. Tambahan seperti scotchlite reflektor, furing, saku ekstra, dan
              kancing berlogo bisa dipilih langsung di formulir.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              to="/pesan"
              className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-md bg-amber-500 text-sm font-bold text-slate-900 hover:bg-amber-400"
            >
              Isi formulir pemesanan
            </Link>
            <a
              href={waLink('Halo CV Ristrich Garment, saya ingin konsultasi model seragam custom')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-md bg-white text-sm font-semibold text-slate-900 hover:bg-slate-100"
            >
              <IkonWhatsApp sx={{ fontSize: 18 }} aria-hidden="true" />
              Tanya via WhatsApp
            </a>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
