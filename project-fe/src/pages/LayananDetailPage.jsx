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
  formatRupiah,
} from '../constants/orderOptions';
import { IkonMeteran, IkonWhatsApp } from '../components/atoms/ikon';
import BagikanTautan from '../components/molecules/BagikanTautan';
import { useJudul } from '../hooks/useJudul';
import { waLink } from '../constants/kontak';

const FALLBACK_IMG = 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=1200&auto=format&fit=crop&q=80';

const btnPrimary =
  'inline-flex items-center justify-center min-h-[44px] px-5 rounded-md bg-amber-500 text-sm font-bold text-slate-900 hover:bg-amber-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900';
const btnSecondary =
  'inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-md bg-white text-sm font-semibold text-slate-900 hover:bg-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900';

function PriceRow({ label, value, sub }) {
  return (
    <div className="flex items-baseline justify-between gap-4 px-4 py-2.5 odd:bg-slate-50">
      <dt className="text-sm text-slate-700">
        {label}
        {sub && <span className="block text-xs text-slate-600">{sub}</span>}
      </dt>
      <dd className="text-sm font-semibold text-slate-900 tabular-nums shrink-0">{value}</dd>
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
  const harga = layanan.harga_dasar;
  const tambahan = tambahanProduk(layanan);
  const pesanHref = `/pesan?kategori=${encodeURIComponent(nama)}`;
  const namaPendek = nama.split(' ')[0].toLowerCase();
  const relatedItems = allLayanan.filter((item) => String(item.id) !== String(id)).slice(0, 3);
  const waHref = waLink(`Halo CV Ristrich Garment, saya mau tanya soal ${nama}.`);

  return (
    <MainLayout activePage="/layanan">
      <div className="pt-2 pb-4 space-y-20">
        <div>
          <nav aria-label="Lokasi halaman" className="mb-8">
            <ol className="flex flex-wrap items-center gap-x-2 text-sm text-slate-600">
              <li><Link to="/" className="inline-flex min-h-[44px] items-center hover:text-slate-950 hover:underline underline-offset-4">Beranda</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link to="/layanan" className="inline-flex min-h-[44px] items-center hover:text-slate-950 hover:underline underline-offset-4">Produk &amp; Harga</Link></li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="font-semibold text-slate-900">{nama}</li>
            </ol>
          </nav>

          <section aria-labelledby="layanan-judul" className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-10 lg:gap-14 items-start">
            <img
              src={layanan.gambar_url || FALLBACK_IMG}
              alt={`Contoh ${nama}`}
              width="1200"
              height="900"
              className="w-full aspect-[4/3] object-cover rounded-lg bg-slate-200"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = FALLBACK_IMG;
              }}
            />

            <div>
              <h1 id="layanan-judul" className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight font-display leading-tight">
                {nama}
              </h1>
              {layanan.deskripsi && (
                <p className="mt-3 text-base text-slate-600 leading-relaxed">{layanan.deskripsi}</p>
              )}

              {harga && (
                <p className="mt-6">
                  <span className="block text-sm text-slate-600">Harga dasar</span>
                  <span className="text-3xl font-black text-slate-950 tabular-nums tracking-tight">
                    {formatRupiah(harga)}
                  </span>
                  <span className="text-base text-slate-600"> /pcs</span>
                </p>
              )}

              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 text-sm">
                <div>
                  <dt className="text-slate-600">Minimal order</dt>
                  <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">{layanan.minimal_order || 24} pcs</dd>
                </div>
                {layanan.estimasi_hari && (
                  <div>
                    <dt className="text-slate-600">Pengerjaan</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">sekitar {layanan.estimasi_hari} hari kerja</dd>
                  </div>
                )}
                {layanan.standar_mesin && (
                  <div>
                    <dt className="text-slate-600">Mesin</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900">{layanan.standar_mesin}</dd>
                  </div>
                )}
                {layanan.toleransi_qc && (
                  <div>
                    <dt className="text-slate-600">Toleransi ukuran</dt>
                    <dd className="mt-0.5 font-semibold text-slate-900 tabular-nums">{layanan.toleransi_qc}</dd>
                  </div>
                )}
              </dl>

              <div className="mt-8 flex flex-col sm:flex-row gap-3">
                <Link to={pesanHref} className={btnPrimary}>Pesan {namaPendek}</Link>
                <a href={waHref} target="_blank" rel="noopener noreferrer" className={btnSecondary}>
                  <IkonWhatsApp sx={{ fontSize: 18 }} aria-hidden="true" />
                  Tanya via WhatsApp
                </a>
              </div>
              <p className="mt-3 text-xs text-slate-600">
                Jenis pakaian di formulir pemesanan langsung terisi {nama}.
              </p>
              <BagikanTautan jenis="produk" id={layanan.id} judul={nama} className="mt-3" />
            </div>
          </section>
        </div>

        {harga && (
          <section aria-labelledby="harga-judul">
            <div className="max-w-2xl">
              <h2 id="harga-judul" className="text-2xl font-bold text-slate-900 tracking-tight">Rincian harga per pcs</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Harga per bahan sudah termasuk harga dasar. Bordir, sablon, dan tambahan ditambahkan di atasnya.
                Angka ini perkiraan; harga final dikirim admin setelah desain dicek.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              <div className="bg-white rounded-lg overflow-hidden">
                <h3 className="px-4 pt-4 pb-3 text-base font-bold text-slate-900">Pilihan bahan</h3>
                <dl>
                  {(layanan.bahan || []).map(({ nama: bahan, selisih }) => (
                    <PriceRow
                      key={bahan}
                      label={bahan}
                      sub={selisih ? `+${formatRupiah(selisih)} dari harga dasar` : 'harga dasar'}
                      value={formatRupiah(harga + selisih)}
                    />
                  ))}
                </dl>
                <p className="px-4 py-3 text-xs text-slate-600">Bahan lain bisa ditulis di formulir, selisihnya dikonfirmasi admin.</p>
              </div>

              <div className="bg-white rounded-lg overflow-hidden">
                <h3 className="px-4 pt-4 pb-3 text-base font-bold text-slate-900">Bordir dan sablon</h3>
                <dl>
                  {BORDIR_POSISI.map((p) => (
                    <PriceRow key={p.id} label={`Bordir ${p.label.toLowerCase()}`} value={`+${formatRupiah(p.harga)}`} />
                  ))}
                  <PriceRow label="Emblem tempel" value={`+${formatRupiah(HARGA_EMBLEM)}`} sub="per emblem" />
                  {SABLON_JENIS.filter((s) => s.harga > 0).map((s) => (
                    <PriceRow key={s.id} label={`Sablon ${s.label}`} value={`+${formatRupiah(s.harga)}`} sub="per titik" />
                  ))}
                </dl>
              </div>

              <div className="space-y-6">
                {tambahan.length > 0 && (
                  <div className="bg-white rounded-lg overflow-hidden">
                    <h3 className="px-4 pt-4 pb-3 text-base font-bold text-slate-900">Tambahan untuk {namaPendek}</h3>
                    <dl>
                      {tambahan.map((t) => (
                        <PriceRow key={t.id} label={t.label} value={`+${formatRupiah(t.harga)}`} />
                      ))}
                    </dl>
                  </div>
                )}

                <div className="bg-slate-900 text-white rounded-lg p-5">
                  <h3 className="text-base font-bold">Potongan kuantitas</h3>
                  <p className="mt-1 text-xs text-slate-300">Berlaku untuk harga dasar dan bahan, tidak untuk bordir dan tambahan.</p>
                  <dl className="mt-4 space-y-2 text-sm">
                    {[...POTONGAN_KUANTITAS].reverse().map((t) => (
                      <div key={t.minPcs} className="flex justify-between gap-4">
                        <dt className="text-slate-300 tabular-nums">mulai {t.minPcs} pcs</dt>
                        <dd className="font-bold text-amber-400 tabular-nums">{Math.round((1 - t.faktor) * 100)}%</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </div>
          </section>
        )}

        <section aria-labelledby="ukuran-judul" className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-8 lg:gap-14">
          <div>
            <h2 id="ukuran-judul" className="flex items-center gap-2.5 text-2xl font-bold text-slate-900 tracking-tight"><IkonMeteran fontSize="medium" aria-hidden="true" />Tabel ukuran</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed max-w-sm">
              Lebar dada diukur dari ketiak ke ketiak saat pakaian diletakkan rata, panjang badan dari bahu
              tertinggi sampai ujung bawah. Toleransi jahit ±0,5 cm. Ukuran di luar tabel bisa ditulis di catatan pesanan.
            </p>
          </div>

          <div className="bg-white rounded-lg overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm">
              <caption className="sr-only">Ukuran {nama} dalam sentimeter</caption>
              <thead className="text-xs text-slate-600">
                <tr>
                  <th scope="col" className="px-4 pt-4 pb-2 text-left font-semibold">Ukuran</th>
                  <th scope="col" className="px-4 pt-4 pb-2 text-right font-semibold">Lebar dada</th>
                  <th scope="col" className="px-4 pt-4 pb-2 text-right font-semibold">Panjang badan</th>
                  <th scope="col" className="px-4 pt-4 pb-2 text-right font-semibold">Panjang lengan</th>
                </tr>
              </thead>
              <tbody>
                {SIZE_CHART.map((row) => (
                  <tr key={row.size} className="odd:bg-slate-50">
                    <th scope="row" className="px-4 py-2.5 text-left font-bold text-slate-900">{row.size}</th>
                    <td className="px-4 py-2.5 text-right text-slate-800 tabular-nums">{row.dada} cm</td>
                    <td className="px-4 py-2.5 text-right text-slate-800 tabular-nums">{row.badan} cm</td>
                    <td className="px-4 py-2.5 text-right text-slate-800 tabular-nums">{row.lengan} cm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {relatedItems.length > 0 && (
          <section aria-labelledby="lain-judul">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="lain-judul" className="text-2xl font-bold text-slate-900 tracking-tight">Produk lain</h2>
              <Link to="/layanan" className="inline-flex min-h-[44px] items-center text-sm font-semibold text-slate-700 underline underline-offset-4 hover:text-slate-950">
                Semua produk
              </Link>
            </div>
            <ul className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedItems.map((item) => {
                const h = item.harga_dasar;
                return (
                  <li key={item.id}>
                    <Link
                      to={`/layanan/${item.id}`}
                      className="group flex gap-4 items-center bg-white rounded-lg p-3 hover:bg-slate-200/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-900"
                    >
                      <img
                        src={item.gambar_url || FALLBACK_IMG}
                        alt=""
                        width="96"
                        height="96"
                        loading="lazy"
                        className="w-20 h-20 rounded object-cover bg-slate-200 shrink-0"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-slate-900 leading-snug group-hover:underline underline-offset-4">
                          {item.nama_layanan}
                        </span>
                        {h && <span className="block mt-1 text-xs text-slate-600 tabular-nums">mulai {formatRupiah(h)}/pcs</span>}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>
    </MainLayout>
  );
}
