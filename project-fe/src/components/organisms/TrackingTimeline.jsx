import React, { useState } from 'react';
import { AdeganPengiriman, AdeganTahap } from '../molecules/AdeganLacak';
import { RincianPaket } from '../molecules/RincianPaket';
import { formatDateIndo, formatTanggal, keteranganPengiriman, keteranganSelesai, tahapPengiriman } from '../../utils/formatters';

const URUTAN_UKURAN = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'];

/** Sama dengan label & deskripsi di Pemesanan::getTimelineAttribute (backend). */
export const TAHAP_PRODUKSI = [
  { label: 'Pesanan Diterima', description: 'Admin menyetujui desain dan rincian pesanan.' },
  { label: 'Antrean Produksi', description: 'Desain siap cetak, bahan baku dialokasikan dari gudang' },
  { label: 'Sedang Dipotong & Dijahit', description: 'Proses pemotongan pola kain, sablon/bordir, & perakitan jahit' },
  { label: 'QC & Finishing', description: 'Pembersihan sisa benang, steam uap, & quality control' },
  { label: 'Selesai', description: 'Pesanan selesai 100%, siap diambil atau dikirim ekspedisi' },
];

function WarnaKain({ value }) {
  if (!value) return '-';
  const hexes = value.match(/#[0-9A-Fa-f]{6}/g) || [];
  const teks = value.replace(/\s*\(#[0-9A-Fa-f]{6}\)/g, '');
  return (
    <span className="inline-flex items-center gap-2 flex-wrap">
      {hexes.length > 0 && (
        <span className="inline-flex" aria-hidden="true">
          {hexes.map((hex, i) => (
            <span
              key={hex + i}
              className={`w-5 h-5 rounded-[4px] ring-1 ring-inset ring-black/10 ${i > 0 ? '-ml-1.5' : ''}`}
              style={{ backgroundColor: hex }}
            />
          ))}
        </span>
      )}
      <span>{teks}</span>
    </span>
  );
}

function CheckMark() {
  return (
    <svg viewBox="0 0 12 12" className="w-2.5 h-2.5" aria-hidden="true">
      <path d="M2.5 6.2 5 8.5l4.5-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function TrackingTimeline({ data, wsConnected = false, liveNotification = null, onRefresh }) {
  const [jeda, setJeda] = useState(false);
  if (!data) return null;

  const isCancelled = data.status_pemesanan === 'Dibatalkan';
  const timeline = data.timeline?.length ? data.timeline : [];
  const isSelesai = data.status_step > 0 && data.status_step === timeline.length;

  const ukuran = Object.entries(data.rincian_ukuran || {}).sort(
    ([a], [b]) => (URUTAN_UKURAN.indexOf(a) + 1 || 99) - (URUTAN_UKURAN.indexOf(b) + 1 || 99)
  );

  const selesai = keteranganSelesai(data);
  const pengiriman = tahapPengiriman(data);
  const ambil = data.metode_pengiriman === 'ambil';
  const keadaan = {
    ambil,
    siap: isSelesai,
    dikirim: Boolean(data.dikirim_tanggal),
    diterima: Boolean(data.diterima_tanggal),
    kategori: data.kategori_pakaian,
    warna: data.warna_kain,
  };

  return (
    <article data-ui="tracking-result" data-jeda={jeda} aria-labelledby="resi-title" className="bg-white rounded-2xl">
      {liveNotification && (
        <p
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 px-6 sm:px-8 py-3 rounded-t-2xl bg-emerald-50 text-sm text-emerald-900"
        >
          <span>
            Baru diperbarui: <strong>{liveNotification.status}</strong>.
          </span>
          <span className="text-xs font-semibold text-emerald-800 tabular-nums">{liveNotification.time} WIB</span>
        </p>
      )}

      <header className="px-6 sm:px-8 pt-7 pb-8 grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
        <div className="min-w-0">
          <h2 id="resi-title" className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight font-display tabular-nums break-all">
            {data.kode_resi}
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Atas nama <span className="font-semibold text-slate-900">{data.pelanggan_nama}</span>
            <span aria-hidden="true" className="mx-2 text-slate-300">/</span>
            <span className="tabular-nums">{data.total_pcs} pcs</span>
            <span aria-hidden="true" className="mx-2 text-slate-300">/</span>
            masuk <span className="tabular-nums">{formatDateIndo(data.tanggal_masuk)}</span>
          </p>
        </div>

        <div className="md:text-right">
          <p className={`text-xl font-extrabold font-display leading-tight ${isCancelled ? 'text-rose-700' : 'text-slate-950'}`}>
            {data.status_pemesanan}
          </p>
          <p className="text-sm text-slate-500 mt-1 tabular-nums">
            {data.status_step === 0 ? 'Admin akan memeriksa desain dan ketersediaan bahan sebelum produksi.' : isCancelled ? 'Pesanan dibatalkan' : isSelesai ? 'Semua tahap selesai' : `Tahap ${data.status_step} dari ${timeline.length}`}
          </p>
        </div>
      </header>

      {selesai && (
        <div className="mx-6 sm:mx-8 mb-10 rounded-xl bg-amber-50 px-5 py-4">
          <p className="text-sm text-slate-700">{selesai.label}</p>
          <p className="mt-0.5 text-lg font-bold text-slate-950 tabular-nums">{selesai.nilai}</p>
          {selesai.catatan && <p className="mt-1 text-sm text-slate-700 break-words">{selesai.catatan}</p>}
        </div>
      )}

      {isCancelled && (
        <div className="mx-6 sm:mx-8 mb-8 p-5 rounded-xl bg-rose-50">
          <h3 className="text-sm font-bold text-rose-900">Pesanan ini dibatalkan</h3>
          <p className="text-sm text-rose-800 mt-1 leading-relaxed">
            {data.alasan_batal || 'Alasan pembatalan belum dicatat admin. Hubungi admin untuk penjelasan lebih lanjut.'}
          </p>
        </div>
      )}

      <section aria-labelledby="tahap-title" className="px-6 sm:px-8 pb-10">
        <div className="mb-4 flex min-h-11 flex-wrap items-center justify-between gap-x-4">
          <h3 id="tahap-title" className="text-lg font-bold text-slate-950 font-display">Tahap produksi</h3>
          {!isCancelled && data.status_step > 0 && (
            <button
              type="button"
              onClick={() => setJeda(!jeda)}
              className="inline-flex items-center min-h-[44px] text-sm font-semibold text-slate-900 underline decoration-slate-400 underline-offset-4 hover:decoration-slate-900 cursor-pointer rounded-sm motion-reduce:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
            >
              {jeda ? 'Putar animasi' : 'Jeda animasi'}
            </button>
          )}
        </div>
        <ol className="grid grid-cols-1 lg:grid-cols-5 gap-y-8">
          {timeline.map((s, idx) => {
            const isLast = idx === timeline.length - 1;
            const isDone = !isCancelled && s.completed && !s.active;
            const isCurrent = !isCancelled && s.active;
            const trackDone = !isCancelled && s.completed && !s.active;

            return (
              <li
                key={s.step}
                aria-current={isCurrent ? 'step' : undefined}
                className="group relative pl-9 lg:pl-0"
              >
                <div className="mb-4 max-w-[15rem] lg:max-w-none overflow-hidden rounded-lg lg:rounded-none lg:group-first:rounded-l-xl lg:group-last:rounded-r-xl">
                  <AdeganTahap
                    tahap={s.label}
                    tercapai={isDone || isCurrent}
                    aktif={isCurrent && !isLast}
                    kategori={data.kategori_pakaian}
                    warna={data.warna_kain}
                  />
                </div>
                <div className={`lg:relative lg:pt-10 ${isLast ? '' : 'lg:pr-5'}`}>
                {!isLast && (
                  <span
                    aria-hidden="true"
                    className={`absolute left-[7px] top-5 -bottom-8 w-1 lg:left-5 lg:top-[8px] lg:right-0 lg:bottom-auto lg:w-auto lg:h-1 ${
                      trackDone ? 'bg-slate-900' : 'bg-slate-200'
                    }`}
                  />
                )}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 top-0.5 lg:top-0 w-[18px] h-[18px] rounded-[4px] flex items-center justify-center ${
                    isDone || (isCurrent && isLast)
                      ? 'bg-slate-900 text-white'
                      : isCurrent
                      ? 'bg-amber-500'
                      : 'bg-slate-200'
                  }`}
                >
                  {(isDone || (isCurrent && isLast)) && <CheckMark />}
                </span>

                <h4
                  className={`text-base font-bold leading-snug font-display ${
                    isCancelled ? 'text-slate-500' : isCurrent || isDone ? 'text-slate-950' : 'text-slate-500'
                  }`}
                >
                  {s.label}
                </h4>
                {isCurrent && !isLast && (
                  <p className="text-sm font-semibold text-amber-800 mt-1">Sedang dikerjakan</p>
                )}
                {(isDone || isCurrent) && (
                  <p className="text-sm text-slate-600 mt-1 tabular-nums">
                    {formatTanggal(s.tanggal, { day: 'numeric', month: 'short', year: 'numeric' }) || 'Tanggal belum dicatat'}
                  </p>
                )}
                <p className={`text-sm mt-2 leading-relaxed ${isCancelled || (!isCurrent && !isDone) ? 'text-slate-500' : 'text-slate-600'}`}>
                  {s.description}
                </p>
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" aria-live="polite">
          {wsConnected ? (
            <p className="flex items-center gap-2 text-slate-600">
              <span aria-hidden="true" className="w-2 h-2 rounded-full bg-emerald-600" />
              Halaman ini ikut berubah begitu admin memperbarui status.
            </p>
          ) : (
            <>
              <p className="text-slate-500">
                Status terakhir diperbarui <span className="tabular-nums">{formatDateIndo(data.terakhir_diperbarui || data.tanggal_masuk)}</span>.
              </p>
              {onRefresh && (
                <button
                  type="button"
                  onClick={onRefresh}
                  className="inline-flex items-center min-h-[44px] font-semibold text-slate-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-900 cursor-pointer rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                >
                  Cek ulang status
                </button>
              )}
            </>
          )}
        </div>
      </section>

      {pengiriman.length > 0 && (
        <section aria-labelledby="kirim-title" className="px-6 sm:px-8 pb-10">
          <h3 id="kirim-title" className="text-lg font-bold text-slate-950 font-display">Status pengiriman</h3>
          <div className="mt-4">
            <AdeganPengiriman {...keadaan} />
          </div>
          {!ambil && isSelesai && keadaan.dikirim && !keadaan.diterima && (
            <p className="mt-2 text-sm text-slate-600">Gambar ini ilustrasi, bukan posisi kurir saat ini.</p>
          )}
          {!ambil && isSelesai && keadaan.dikirim && <RincianPaket order={data} />}
          <ol className="mt-6 grid gap-x-6 gap-y-5 sm:grid-cols-3">
            {pengiriman.map((t) => (
              <li key={t.label} className="flex gap-3 min-w-0">
                <span
                  aria-hidden="true"
                  className={`mt-0.5 shrink-0 w-[18px] h-[18px] rounded-[4px] flex items-center justify-center ${t.sudah ? 'bg-slate-900 text-white' : 'bg-slate-200'}`}
                >
                  {t.sudah && <CheckMark />}
                </span>
                <div className="min-w-0">
                  <p className={`text-base font-bold break-words ${t.sudah ? 'text-slate-950' : 'text-slate-600'}`}>{t.label}</p>
                  <p className="text-sm text-slate-600 tabular-nums">
                    {t.sudah ? formatTanggal(t.tanggal) || 'Tanggal belum dicatat' : 'Belum'}
                  </p>
                  {t.sudah && <p className="mt-1 text-sm text-slate-600">{t.catatan}</p>}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section
        aria-labelledby="rincian-title"
        className="bg-slate-100/70 rounded-b-2xl px-6 sm:px-8 py-8 grid gap-8 lg:grid-cols-2"
      >
        <h3 id="rincian-title" className="sr-only">Rincian pesanan</h3>

        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 content-start gap-x-6 gap-y-4 text-sm">
          <div>
            <dt className="text-slate-600">Jenis pakaian</dt>
            <dd className="font-semibold text-slate-900 mt-0.5">{data.kategori_pakaian}</dd>
          </div>
          <div>
            <dt className="text-slate-600">Bahan</dt>
            <dd className="font-semibold text-slate-900 mt-0.5">{data.jenis_bahan}</dd>
          </div>
          <div className="sm:col-span-2 lg:col-span-1">
            <dt className="text-slate-600">Warna kain</dt>
            <dd className="font-semibold text-slate-900 mt-1">
              <WarnaKain value={data.warna_kain} />
            </dd>
          </div>
          <div className="sm:col-span-2 lg:col-span-1">
            <dt className="text-slate-600">Pengiriman</dt>
            <dd className="font-semibold text-slate-900 mt-0.5 break-words">{keteranganPengiriman(data)}</dd>
          </div>
        </dl>

        <div className="min-w-0">
          <table className="w-full text-sm">
            <caption className="text-left text-slate-600 pb-2">Jumlah per ukuran</caption>
            <thead className="sr-only">
              <tr>
                <th scope="col">Ukuran</th>
                <th scope="col">Jumlah</th>
              </tr>
            </thead>
            <tbody>
              {ukuran.map(([size, count]) => (
                <tr key={size} className={count > 0 ? 'text-slate-900' : 'text-slate-600'}>
                  <th scope="row" className="text-left font-semibold py-1.5 w-16">{size}</th>
                  <td className="py-1.5">
                    <span className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="h-2 rounded-sm bg-slate-900"
                        style={{ width: data.total_pcs ? `${(count / data.total_pcs) * 100}%` : 0, maxWidth: '8rem' }}
                      />
                      <span className="tabular-nums font-semibold">{count}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="text-slate-900">
                <th scope="row" className="text-left font-semibold pt-3">Total</th>
                <td className="pt-3 tabular-nums font-bold">{data.total_pcs} pcs</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </article>
  );
}

export default TrackingTimeline;
