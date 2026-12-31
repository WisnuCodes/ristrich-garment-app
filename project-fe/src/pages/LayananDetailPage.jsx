import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import { catalogService } from '../services/trackingService';
import { SIZE_CHART, POTONGAN_KUANTITAS, formatRupiah, getQtyDiscount, hitungEstimasi } from '../constants/orderOptions';
import RupiahBergerak from '../components/atoms/RupiahBergerak';
import { jenisProduk } from '../components/atoms/ikon';
import { gayaKain } from '../components/molecules/AdeganLacak';
import Busana, { PolaBertingkat, WARNA_JENIS } from '../components/molecules/Busana';
import SpesifikasiProduk from '../components/organisms/SpesifikasiProduk';
import { useJudul } from '../hooks/useJudul';

const WADAH = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const JUDUL = 'muncul font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]';
const btnPrimary = 'tombol tombol-accent tombol-md';
const btnSecondary = 'tombol tombol-secondary tombol-md gap-2';

function DetailSkeleton() {
  return (
    <div className="pt-6 grid grid-cols-1 lg:grid-cols-2 gap-10 animate-pulse motion-reduce:animate-none" aria-busy="true" aria-label="Memuat detail layanan">
      <div className="aspect-[4/3] bg-slate-200 rounded-lg" />
      <div className="space-y-4">
        <div className="h-4 w-48 bg-slate-200 rounded" />
        <div className="h-10 w-3/4 bg-slate-200 rounded" />
        <div className="h-4 w-full bg-slate-100 rounded" />
        <div className="h-24 w-full bg-slate-100 rounded mt-6" />
      </div>
    </div>
  );
}

export default function LayananDetailPage() {
  const { id } = useParams();
  const [layanan, setLayanan] = useState(null);
  const [allLayanan, setAllLayanan] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pilihan, setPilihan] = useState(null);
  const [ukuran, setUkuran] = useState('L');

  useJudul(error === 'notfound' ? 'Produk tidak ditemukan' : layanan?.nama_layanan, layanan?.deskripsi);

  const loadData = useCallback(async (signal) => {
    setLoading(true);
    setError(null);
    try {
      const [detailRes, listRes] = await Promise.all([
        catalogService.getLayananDetail(id),
        catalogService.getLayanan(),
      ]);
      if (signal?.cancelled) return;
      setLayanan(detailRes.data);
      setPilihan({
        bahan: detailRes.data.bahan?.[0]?.nama,
        warna: WARNA_JENIS[jenisProduk(detailRes.data.nama_layanan)],
        bordir: [], sablonJenis: 'tidak', sablonPosisi: [], tambahan: [],
      });
      setAllLayanan(listRes.data || []);
    } catch (err) {
      if (signal?.cancelled) return;
      setError(err.response?.status === 404 ? 'notfound' : 'network');
    } finally {
      if (!signal?.cancelled) setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const signal = { cancelled: false };
    loadData(signal);
    window.scrollTo(0, 0);
    return () => { signal.cancelled = true; };
  }, [loadData]);

  if (loading) {
    return (
      <MainLayout activePage="/layanan">
        <DetailSkeleton />
      </MainLayout>
    );
  }

  if (error || !layanan) {
    const notFound = error !== 'network';
    return (
      <MainLayout activePage="/layanan">
        <div className="pt-6 pb-4 max-w-xl">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {notFound ? 'Produk ini tidak ditemukan' : 'Detail produk belum bisa dimuat'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            {notFound
              ? 'Mungkin sudah dihapus atau tautannya salah ketik. Daftar lengkapnya ada di Produk & Harga.'
              : 'Koneksi ke server terputus. Coba muat ulang beberapa saat lagi.'}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {!notFound && (
              <button type="button" onClick={() => loadData()} className={btnPrimary}>
                Muat ulang
              </button>
            )}
            <Link to="/layanan" className={notFound ? btnPrimary : btnSecondary}>
              Lihat semua produk
            </Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  const nama = layanan.nama_layanan;
  const jenis = jenisProduk(nama);
  const minimal = layanan.minimal_order || 24;
  const jenjang = [minimal, ...POTONGAN_KUANTITAS.map((t) => t.minPcs).filter((n) => n > minimal).reverse()];
  const relatedItems = allLayanan.filter((item) => String(item.id) !== String(id)).slice(0, 3);
  const baris = SIZE_CHART.find((r) => r.size === ukuran);
  const warna = pilihan.warna;
  const adaTambahan = pilihan.bordir.length + pilihan.tambahan.length > 0 || (pilihan.sablonJenis !== 'tidak' && pilihan.sablonPosisi.length > 0);

  return (
    <MainLayout activePage="/layanan" fullWidth>
      <section className="bg-white pb-20 pt-4 lg:pb-28">
        <div className={WADAH}>
          <nav aria-label="Lokasi halaman" className="mb-4">
            <ol className="flex flex-wrap items-center gap-x-2 text-sm text-slate-700">
              <li><Link to="/layanan" className="inline-flex min-h-11 items-center underline-offset-4 hover:text-slate-950 hover:underline">Produk &amp; Harga</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-semibold text-slate-950">{nama}</li>
            </ol>
          </nav>

          <SpesifikasiProduk key={layanan.id} item={layanan} pilihan={pilihan} onUbah={(baru) => setPilihan((lama) => ({ ...lama, ...baru }))} />
        </div>
      </section>

      {layanan.harga_dasar > 0 && (
        <section aria-labelledby="harga-judul" className="baju-panggung overflow-clip py-20 text-slate-950 lg:py-28" style={gayaKain(warna)}>
          <div className={WADAH}>
            <h2 id="harga-judul" className={JUDUL}>Makin banyak, makin murah</h2>
            <p className="muncul mt-4 max-w-2xl text-base leading-relaxed lg:text-lg">
              Harga per pcs untuk {pilihan.bahan ? `bahan ${pilihan.bahan}` : 'bahan dasar'}{adaTambahan ? ', sudah dengan bordir, sablon, dan tambahan yang Anda pilih' : ''}. Satu lipatan di gambar mewakili 10 pcs.
            </p>
            <ol className="tumpuk mt-10 lg:mt-12">
              {jenjang.map((n, i) => {
                const { hargaSatuan } = hitungEstimasi({ produk: layanan, jenisBahan: pilihan.bahan, jumlahEmblem: 0, totalPcs: n, ...pilihan });
                const hemat = 1 - getQtyDiscount(n);
                return (
                  <li key={n} style={{ '--i': i }}>
                    <div aria-hidden="true" className="tumpuk-lipatan">
                      {Array.from({ length: Math.max(1, Math.round(n / 10)) }, (_, j) => <span key={j} style={{ '--j': j }} />)}
                    </div>
                    <p className="tumpuk-teks">
                      <span className="block text-base font-semibold">{i ? 'Mulai' : 'Minimal'} {n} pcs</span>
                      <span className="mt-1 block font-display text-2xl font-bold tracking-tight tabular-nums lg:text-4xl"><RupiahBergerak nilai={hargaSatuan} /></span>
                      <span className="mt-1 block text-base">{hemat > 0 ? `Harga dasar dan bahan turun ${Math.round(hemat * 100)}%` : 'Harga normal'}</span>
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      )}

      <section aria-labelledby="ukuran-judul" className="overflow-clip bg-white py-20 lg:py-28">
        <div className={`${WADAH} grid items-center gap-10 lg:grid-cols-12 lg:gap-12`}>
          {jenis && (
            <div className="baju-panggung rounded-lg p-3 sm:p-6 lg:col-span-5" style={gayaKain(warna)}>
              <PolaBertingkat jenis={jenis} warna={warna} daftar={SIZE_CHART} ukuran={ukuran} label={`${nama} ukuran ${ukuran}: lebar ${baris.dada} cm, panjang ${baris.badan} cm`} />
            </div>
          )}
          <div className={jenis ? 'min-w-0 lg:col-span-7' : 'min-w-0 lg:col-span-12'}>
            <h2 id="ukuran-judul" className={JUDUL}>Ukuran S sampai 3XL</h2>
            <p className="muncul mt-4 max-w-xl text-base leading-relaxed text-slate-800">
              Lebar dada diukur dari ketiak ke ketiak saat pakaian diletakkan rata, panjang badan dari bahu tertinggi sampai ujung bawah.
              Toleransi jahit ±0,5 cm. Ukuran di luar tabel bisa ditulis di catatan pesanan.
            </p>
            <table className="mt-6 w-full text-base tabular-nums">
              <caption className="sr-only">Ukuran {nama} dalam sentimeter</caption>
              <thead className="text-sm text-slate-700">
                <tr>
                  {['Ukuran', 'Lebar dada', 'Panjang badan', 'Panjang lengan'].map((t, i) => (
                    <th key={t} scope="col" className={`px-2 pb-2 align-bottom font-semibold sm:px-4 ${i ? 'text-right' : 'text-left'}`}>{t}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SIZE_CHART.map((row) => (
                  <tr key={row.size} data-pilih={row.size === ukuran || undefined} onClick={() => setUkuran(row.size)} className="ukuran-baris">
                    <th scope="row" className="p-0 text-left">
                      <button type="button" aria-pressed={row.size === ukuran} className="min-h-12 w-full rounded-l-lg px-2 text-left text-lg font-bold focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700 sm:px-4">{row.size}</button>
                    </th>
                    <td className="px-2 text-right sm:px-4">{row.dada} cm</td>
                    <td className="px-2 text-right sm:px-4">{row.badan} cm</td>
                    <td className="rounded-r-lg px-2 text-right sm:px-4">{row.lengan} cm</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {layanan.standar_mesin && <p className="mt-5 text-base text-slate-800">Dikerjakan dengan <span className="font-semibold text-slate-950">{layanan.standar_mesin}</span>{layanan.toleransi_qc && <>, toleransi <span className="font-semibold text-slate-950">{layanan.toleransi_qc}</span></>}.</p>}
          </div>
        </div>
      </section>

      {relatedItems.length > 0 && (
        <section aria-labelledby="lain-judul" className="-mb-24 overflow-clip bg-slate-100 pt-20 lg:pt-28">
          <div className={`${WADAH} flex flex-wrap items-end justify-between gap-x-8 gap-y-3 pb-10`}>
            <h2 id="lain-judul" className={JUDUL}>Produk lain</h2>
            <Link to="/layanan" className="inline-flex min-h-11 items-center text-base font-semibold underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-950">Semua produk</Link>
          </div>
          <ul className="grid md:grid-cols-3">
            {relatedItems.map((item) => {
              const j = jenisProduk(item.nama_layanan);
              return (
                <li key={item.id}>
                  <Link to={`/layanan/${item.id}`} style={gayaKain(WARNA_JENIS[j])}
                    className="lain baju-panggung flex h-full items-center gap-4 overflow-clip px-4 py-4 text-slate-950 focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-blue-700 sm:px-6 md:flex-col md:items-stretch md:px-8 md:pb-10 md:pt-0">
                    {j ? <Busana jenis={j} warna={WARNA_JENIS[j]} gantungan viewBox="20 0 360 400" className="lain-baju w-24 shrink-0 md:mx-auto md:w-full md:max-w-64" />
                      : <img src={item.gambar_url} alt="" loading="lazy" className="h-24 w-24 shrink-0 object-cover md:h-72 md:w-full" />}
                    <span className="md:mt-4">
                      <span className="block font-display text-lg font-bold leading-snug lg:text-xl">{item.nama_layanan}</span>
                      {item.harga_dasar > 0 && <span className="mt-1 block text-base font-semibold tabular-nums">mulai {formatRupiah(item.harga_dasar)}</span>}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </MainLayout>
  );
}
