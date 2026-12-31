import Kata from '../atoms/Kata';
import { jenisProduk } from '../atoms/ikon';
import { AdeganPengiriman } from '../molecules/AdeganLacak';
import { RakMasuk } from '../molecules/RakBaju';
import { RincianPaket } from '../molecules/RincianPaket';
import { formatDateIndo, formatTanggal, keteranganPengiriman, tahapPengiriman } from '../../utils/formatters';

const WADAH = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const JUDUL = 'kata-gulir font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]';
const BATAS_BAJU = 2000;
const TANPA = [];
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

/** Bagian di bawah jalur produksi: pengiriman, lalu isi pesanan. */
export function TrackingTimeline({ data, wsConnected = false, onRefresh }) {
  const isSelesai = data.status_pemesanan === 'Selesai';
  const ukuran = Object.entries(data.rincian_ukuran || {})
    .filter(([, jumlah]) => jumlah > 0)
    .sort(([a], [b]) => (URUTAN_UKURAN.indexOf(a) + 1 || 99) - (URUTAN_UKURAN.indexOf(b) + 1 || 99));
  const terbanyak = Math.max(...ukuran.map(([, jumlah]) => jumlah));
  const pengiriman = tahapPengiriman(data);
  const ambil = data.metode_pengiriman === 'ambil';
  const dikirim = Boolean(data.dikirim_tanggal);
  const diterima = Boolean(data.diterima_tanggal);
  const jenis = jenisProduk(data.kategori_pakaian);
  const perBaju = Math.ceil(data.total_pcs / BATAS_BAJU);

  return (
    <article data-ui="tracking-result" aria-label={`Rincian pesanan ${data.kode_resi}`} className="bg-white text-slate-950">
      <div className={`${WADAH} flex min-h-16 flex-wrap items-center gap-x-4 py-2 text-base`} aria-live="polite">
        {wsConnected ? (
          <p className="flex items-center gap-2">
            <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
            Halaman ini ikut berubah begitu admin memperbarui status.
          </p>
        ) : (
          <>
            <p>Status terakhir diperbarui <span className="tabular-nums">{formatDateIndo(data.terakhir_diperbarui || data.tanggal_masuk)}</span>.</p>
            {onRefresh && (
              <button type="button" onClick={onRefresh} className="min-h-11 rounded-sm font-semibold underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
                Cek ulang status
              </button>
            )}
          </>
        )}
      </div>

      {pengiriman.length > 0 && (
        <section aria-labelledby="kirim-title" className="overflow-clip pt-10 lg:pt-16">
          <div className={WADAH}>
            <h2 id="kirim-title" className={JUDUL}><Kata>Status pengiriman</Kata></h2>
          </div>
          {isSelesai && (
            <div className="kirim-adegan mt-8 lg:mt-10">
              <AdeganPengiriman ambil={ambil} dikirim={dikirim} diterima={diterima} kategori={data.kategori_pakaian} warna={data.warna_kain} />
            </div>
          )}
          <div className={`${WADAH} pb-20 pt-6 lg:pb-28`}>
            {isSelesai && !ambil && dikirim && !diterima && <p className="text-base">Gambar ini ilustrasi, bukan posisi kurir saat ini.</p>}
            <ol className="mt-6 grid gap-x-10 gap-y-6 md:grid-cols-3">
              {pengiriman.map((t, i) => (
                <li key={t.label} data-sudah={t.sudah || undefined} className="kirim-tahap min-w-0" style={{ '--i': i }}>
                  <h3 className="mt-4 break-words font-display text-xl font-bold tracking-tight lg:text-2xl">{t.label}</h3>
                  <p className="mt-1 text-base font-semibold tabular-nums">{t.sudah ? formatTanggal(t.tanggal) || 'Tanggal belum dicatat' : 'Belum'}</p>
                  {t.sudah && <p className="mt-1 text-base">{t.catatan}</p>}
                </li>
              ))}
            </ol>
            {isSelesai && !ambil && dikirim && <div className="mt-4"><RincianPaket order={data} /></div>}
          </div>
        </section>
      )}

      <section aria-labelledby="rincian-title" className="overflow-clip bg-slate-100 pb-20 pt-16 lg:pb-28 lg:pt-24">
        <div className={WADAH}>
          <h2 id="rincian-title" className={JUDUL}><Kata>{`${data.total_pcs.toLocaleString('id-ID')} pcs dalam pesanan ini`}</Kata></h2>
          {jenis && (
            <p className="muncul mt-4 max-w-2xl text-base leading-relaxed lg:text-lg">
              Satu baju di rak mewakili {perBaju.toLocaleString('id-ID')} pcs dalam warna kain yang dipesan. Logo dan bordir tidak digambar.
            </p>
          )}
        </div>
        {jenis && (
          <div className="mt-10 lg:mt-12">
            <RakMasuk jumlah={Math.round(data.total_pcs / perBaju)} jenis={jenis} warna={data.warna_kain} tambahan={TANPA} logo={false} />
          </div>
        )}
        <div className={`${WADAH} mt-10 grid gap-10 lg:mt-14 lg:grid-cols-2 lg:gap-16`}>
          <dl className="grid content-start gap-x-8 gap-y-6 text-base sm:grid-cols-2">
            {[
              ['Jenis pakaian', data.kategori_pakaian],
              ['Bahan', data.jenis_bahan],
              ['Warna kain', <WarnaKain key="warna" value={data.warna_kain} />],
              ['Pengiriman', keteranganPengiriman(data)],
            ].map(([nama, isi]) => (
              <div key={nama} className="muncul min-w-0">
                <dt>{nama}</dt>
                <dd className="mt-1 break-words text-lg font-bold leading-snug">{isi}</dd>
              </div>
            ))}
          </dl>

          <table className="w-full text-base">
            <caption className="pb-2 text-left">Jumlah per ukuran</caption>
            <thead className="sr-only">
              <tr><th scope="col">Ukuran</th><th scope="col">Jumlah</th></tr>
            </thead>
            <tbody>
              {ukuran.map(([size, count]) => (
                <tr key={size}>
                  <th scope="row" className="w-16 py-1.5 text-left text-lg font-bold">{size}</th>
                  <td className="py-1.5">
                    <span className="flex items-center gap-3">
                      <span aria-hidden="true" className="flex-1"><span className="ukuran-batang" style={{ width: `${(count / terbanyak) * 100}%` }} /></span>
                      <span className="w-14 text-right text-lg font-bold tabular-nums">{count}</span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" className="pt-3 text-left font-bold">Total</th>
                <td className="pt-3 text-right text-lg font-bold tabular-nums">{data.total_pcs} pcs</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </article>
  );
}

export default TrackingTimeline;
