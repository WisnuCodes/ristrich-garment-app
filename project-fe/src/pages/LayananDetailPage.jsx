import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import { catalogService } from '../services/trackingService';
import {
  SIZE_CHART,
  BORDIR_POSISI,
  HARGA_EMBLEM,
  SABLON_JENIS,
  tambahanProduk,
  POTONGAN_KUANTITAS,
  getQtyDiscount,
  formatRupiah,
} from '../constants/orderOptions';
import RupiahBergerak from '../components/atoms/RupiahBergerak';
import { IkonWhatsApp, jenisProduk } from '../components/atoms/ikon';
import { gayaKain } from '../components/molecules/AdeganLacak';
import Busana, { Ukuran, WARNA_JENIS } from '../components/molecules/Busana';
import ProdukPeraga from '../components/organisms/ProdukPeraga';
import BagikanTautan from '../components/molecules/BagikanTautan';
import { useJudul } from '../hooks/useJudul';
import { waLink } from '../constants/kontak';

const WADAH = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const JUDUL = 'muncul font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]';
const btnPrimary = 'tombol tombol-accent tombol-md';
const btnSecondary = 'tombol tombol-secondary tombol-md gap-2';

function DaftarHarga({ judul, baris, catatan }) {
  if (!baris.length) return null;
  return (
    <div className="muncul min-w-0">
      <h3 className="font-display text-xl font-bold tracking-tight text-slate-950">{judul}</h3>
      <dl className="mt-4 space-y-2.5 text-base">
        {baris.map(([label, nilai]) => (
          <div key={label} className="flex items-baseline gap-2">
            <dt className="text-slate-800">{label}</dt>
            <span aria-hidden="true" className="nota-titik" />
            <dd className="shrink-0 font-bold tabular-nums text-slate-950">{nilai}</dd>
          </div>
        ))}
      </dl>
      {catatan && <p className="mt-4 text-sm text-slate-700">{catatan}</p>}
    </div>
  );
}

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
  const [bahan, setBahan] = useState(null);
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
  const tambahan = tambahanProduk(layanan);
  const daftarBahan = layanan.bahan || [];
  const bahanKini = daftarBahan.find((b) => b.nama === bahan) || daftarBahan[0];
  const hargaBahan = layanan.harga_dasar && layanan.harga_dasar + (bahanKini?.selisih || 0);
  const minimal = layanan.minimal_order || 24;
  const jenjang = [minimal, ...POTONGAN_KUANTITAS.map((t) => t.minPcs).filter((n) => n > minimal).reverse()];
  const relatedItems = allLayanan.filter((item) => String(item.id) !== String(id)).slice(0, 3);
  const baris = SIZE_CHART.find((r) => r.size === ukuran);

  return (
    <MainLayout activePage="/layanan" fullWidth>
      <section className="overflow-clip bg-white pb-20 pt-4 lg:pb-28">
        <div className={WADAH}>
          <nav aria-label="Lokasi halaman" className="mb-4">
            <ol className="flex flex-wrap items-center gap-x-2 text-sm text-slate-700">
              <li><Link to="/layanan" className="inline-flex min-h-11 items-center underline-offset-4 hover:text-slate-950 hover:underline">Produk &amp; Harga</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-semibold text-slate-950">{nama}</li>
            </ol>
          </nav>

          <ProdukPeraga key={layanan.id} item={layanan} utama onBahan={setBahan}>
            <a href={waLink(`Halo CV Ristrich Garment, saya mau tanya soal ${nama}.`)} target="_blank" rel="noopener noreferrer" className="tombol tombol-secondary tombol-lg gap-2">
              <IkonWhatsApp sx={{ fontSize: 20 }} aria-hidden="true" /> Tanya via WhatsApp
            </a>
            <BagikanTautan jenis="produk" id={layanan.id} judul={nama} className="basis-full" />
          </ProdukPeraga>
        </div>
      </section>

      {hargaBahan > 0 && (
        <section aria-labelledby="harga-judul" className="overflow-clip bg-slate-950 py-20 text-white lg:py-28">
          <div className={WADAH}>
            <h2 id="harga-judul" className={JUDUL}>Makin banyak, makin murah</h2>
            <p className="muncul mt-4 max-w-2xl text-base leading-relaxed lg:text-lg">
              Harga per pcs untuk bahan {bahanKini?.nama || 'dasar'}, sebelum bordir dan tambahan. Potongan berlaku untuk harga dasar dan bahan.
            </p>
            <ol className="jenjang mt-10 lg:mt-12">
              {jenjang.map((n, i) => {
                const faktor = getQtyDiscount(n);
                return (
                  <li key={n} className="jenjang-kolom" style={{ '--f': faktor, '--i': i }}>
                    <span aria-hidden="true" className="jenjang-hemat" />
                    <span aria-hidden="true" className="jenjang-isi" />
                    <p className="jenjang-teks">
                      <span className="block text-base font-semibold">{i ? 'mulai' : 'minimal'} {n} pcs</span>
                      <span className="mt-1 block font-display text-2xl font-bold tracking-tight tabular-nums lg:text-4xl"><RupiahBergerak nilai={Math.round(hargaBahan * faktor)} /></span>
                      <span className="mt-1 block text-sm font-semibold">{faktor < 1 ? `hemat ${Math.round((1 - faktor) * 100)}%` : 'harga normal'}</span>
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      )}

      {layanan.harga_dasar > 0 && (
        <section aria-labelledby="tambahan-judul" className="overflow-clip bg-slate-100 py-20 lg:py-28">
          <div className={WADAH}>
            <h2 id="tambahan-judul" className={JUDUL}>Daftar harga lengkap</h2>
            <p className="muncul mt-4 max-w-2xl text-base leading-relaxed text-slate-800 lg:text-lg">
              Semua per pcs. Angka ini perkiraan, harga final dikirim admin setelah desain dicek.
            </p>
            <div className="mt-10 grid gap-10 md:grid-cols-2 lg:mt-12 lg:grid-cols-3 lg:gap-14">
              <DaftarHarga judul="Bahan, termasuk harga dasar" catatan="Bahan lain bisa ditulis di formulir, selisihnya dikonfirmasi admin."
                baris={daftarBahan.map((b) => [b.nama, formatRupiah(layanan.harga_dasar + b.selisih)])} />
              <DaftarHarga judul="Bordir dan sablon" catatan="Sablon dihitung per titik, emblem dihitung per buah."
                baris={[
                  ...BORDIR_POSISI.map((p) => [`Bordir ${p.label.toLowerCase()}`, `+${formatRupiah(p.harga)}`]),
                  ['Emblem tempel', `+${formatRupiah(HARGA_EMBLEM)}`],
                  ...SABLON_JENIS.filter((s) => s.harga > 0).map((s) => [`Sablon ${s.label}`, `+${formatRupiah(s.harga)}`]),
                ]} />
              {tambahan.length > 0 && (
                <DaftarHarga judul="Tambahan" baris={tambahan.map((t) => [t.label, `+${formatRupiah(t.harga)}`])} />
              )}
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="ukuran-judul" className="overflow-clip bg-white py-20 lg:py-28">
        <div className={`${WADAH} grid items-center gap-10 lg:grid-cols-12 lg:gap-12`}>
          {jenis && (
            <div className="baju-panggung rounded-lg p-4 sm:p-8 lg:col-span-5" style={gayaKain(WARNA_JENIS[jenis])}>
              <Busana jenis={jenis} warna={WARNA_JENIS[jenis]} viewBox="20 20 390 430" label={`${nama} ukuran ${ukuran}: lebar ${baris.dada} cm, panjang ${baris.badan} cm`}
                className="ukuran-baju mx-auto h-72 w-full sm:h-[26rem]" style={{ ...gayaKain(WARNA_JENIS[jenis]), '--besar': baris.dada / SIZE_CHART.at(-1).dada }}>
                <Ukuran lebar={baris.dada} panjang={baris.badan} />
              </Busana>
            </div>
          )}
          <div className={jenis ? 'min-w-0 lg:col-span-7' : 'min-w-0 lg:col-span-12'}>
            <h2 id="ukuran-judul" className={JUDUL}>Tabel ukuran</h2>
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
