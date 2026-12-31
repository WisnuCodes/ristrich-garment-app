import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ChevronLeft from '@mui/icons-material/ChevronLeft';
import ChevronRight from '@mui/icons-material/ChevronRight';
import AdminLayout from '../../components/templates/AdminLayout';
import AdminButton from '../../components/atoms/AdminButton';
import Spinner from '../../components/atoms/Spinner';
import StatusBadge from '../../components/molecules/StatusBadge';
import { pesananService } from '../../services/pesananService';
import { formatTanggal, hariJakarta } from '../../utils/formatters';

const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const MUAT = 3;
const tautan = (p) => `/admin/pesanan?cari=${p.kode_resi}`;
const geser = (bulan, n) => {
  const [tahun, b] = bulan.split('-').map(Number);
  return new Date(Date.UTC(tahun, b - 1 + n, 1)).toISOString().slice(0, 7);
};
const telat = (p, hariIni) => Math.round((Date.parse(hariIni) - Date.parse(p.target_selesai)) / 86400000);

function Kartu({ p }) {
  const warna = p.terlambat ? 'border-rose-700 bg-rose-50 hover:bg-rose-100'
    : p.status_pemesanan === 'Selesai' ? 'border-slate-300 bg-slate-50 text-slate-600 hover:bg-slate-100'
      : 'border-amber-500 bg-amber-50 hover:bg-amber-100';
  const status = p.terlambat ? 'Terlambat' : p.status_pemesanan;
  return (
    <Link to={tautan(p)} title={`${p.pelanggan || 'Pelanggan'}, ${p.kategori_pakaian}, ${status}`}
      className={`block min-w-0 rounded-md border-l-[3px] px-2 py-1.5 text-xs leading-snug ${warna}`}>
      <span className="block truncate font-mono font-semibold">{p.kode_resi}</span>
      <span className="block truncate">{p.total_pcs} pcs · {p.pelanggan}</span>
      <span className="sr-only">{status}</span>
    </Link>
  );
}

function Baris({ p, keterangan }) {
  return (
    <li>
      <Link to={tautan(p)} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3 text-sm hover:bg-slate-50">
        <span className="min-w-0">
          <strong className="block font-mono">{p.kode_resi}</strong>
          <span className="block text-slate-600">{p.pelanggan} · {p.kategori_pakaian} · {p.total_pcs} pcs</span>
          {keterangan && <span className="block font-medium text-rose-800">{keterangan}</span>}
        </span>
        <StatusBadge status={p.status_pemesanan} />
      </Link>
    </li>
  );
}

export default function KalenderPage() {
  const [params, setParams] = useSearchParams();
  const bulanIni = hariJakarta().slice(0, 7);
  const diminta = params.get('bulan');
  const bulan = /^20\d{2}-(0[1-9]|1[0-2])$/.test(diminta || '') ? diminta : bulanIni;
  const [hasil, setHasil] = useState(null);
  const [gagal, setGagal] = useState(false);
  const [ulang, setUlang] = useState(0);

  useEffect(() => {
    let aktif = true;
    setGagal(false);
    pesananService.getKalender(bulan)
      .then((res) => aktif && setHasil({ bulan, ...res.data }))
      .catch(() => aktif && setGagal(true));
    return () => { aktif = false; };
  }, [bulan, ulang]);

  const data = hasil?.bulan === bulan ? hasil : null;
  const perHari = {};
  data?.pesanan.forEach((p) => { (perHari[p.target_selesai] ||= []).push(p); });

  const [tahun, b] = bulan.split('-').map(Number);
  const jumlahHari = new Date(Date.UTC(tahun, b, 0)).getUTCDate();
  const kosong = (new Date(Date.UTC(tahun, b - 1, 1)).getUTCDay() + 6) % 7;
  const tanggal = Array.from({ length: jumlahHari }, (_, i) => `${bulan}-${String(i + 1).padStart(2, '0')}`);
  const sisa = (7 - ((kosong + jumlahHari) % 7)) % 7;
  const namaBulan = formatTanggal(`${bulan}-01`, { month: 'long', year: 'numeric' });
  const pindah = (tujuan) => setParams(tujuan === bulanIni ? {} : { bulan: tujuan }, { replace: true });
  const belumSelesai = data?.pesanan.filter((p) => p.status_pemesanan !== 'Selesai') || [];

  return (
    <AdminLayout activeTab="kalender" title="Kalender produksi">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight">Kalender produksi</h1>
          <p className="mt-1 text-sm text-slate-600">Pesanan muncul pada tanggal target selesainya. Pilih pesanan untuk membuka dan mengubah jadwalnya.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <AdminButton aria-label="Bulan sebelumnya" onClick={() => pindah(geser(bulan, -1))}><ChevronLeft /></AdminButton>
          <h2 aria-live="polite" className="min-w-36 text-center font-semibold">{namaBulan}</h2>
          <AdminButton aria-label="Bulan berikutnya" onClick={() => pindah(geser(bulan, 1))}><ChevronRight /></AdminButton>
          {bulan !== bulanIni && <AdminButton onClick={() => pindah(bulanIni)}>Bulan ini</AdminButton>}
        </div>
      </header>

      {gagal && <p role="alert" className="text-sm">Kalender gagal dimuat. <AdminButton onClick={() => setUlang((n) => n + 1)}>Coba lagi</AdminButton></p>}
      {!data && !gagal && <div className="flex justify-center py-20"><Spinner label="Memuat kalender..." /></div>}

      {data && !gagal && (
        <div className="space-y-8">
          {data.terlambat.length > 0 && (
            <section className="rounded-xl border border-rose-300 px-4 pt-4 sm:px-5">
              <h2 className="text-lg font-semibold text-rose-900">{data.terlambat.length} pesanan lewat target</h2>
              <ul className="mt-2 max-h-80 divide-y divide-slate-200 overflow-y-auto">
                {data.terlambat.map((p) => (
                  <Baris key={p.id} p={p} keterangan={`Lewat ${telat(p, data.hari_ini)} hari, target ${formatTanggal(p.target_selesai, { day: 'numeric', month: 'long', year: 'numeric' })}`} />
                ))}
              </ul>
            </section>
          )}

          <section aria-label={`Target selesai ${namaBulan}`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm text-slate-600">
              <p>
                {data.pesanan.length
                  ? <><strong className="text-slate-900">{belumSelesai.length}</strong> belum selesai ({belumSelesai.reduce((n, p) => n + p.total_pcs, 0).toLocaleString('id-ID')} pcs), <strong className="text-slate-900">{data.pesanan.length - belumSelesai.length}</strong> sudah selesai</>
                  : 'Tidak ada pesanan dengan target selesai di bulan ini.'}
              </p>
              <ul className="hidden gap-4 lg:flex">
                {[['bg-amber-500', 'Dikerjakan'], ['bg-rose-700', 'Lewat target'], ['bg-slate-300', 'Selesai']].map(([warna, nama]) => (
                  <li key={nama} className="flex items-center gap-2"><span className={`h-3 w-[3px] ${warna}`} aria-hidden="true" />{nama}</li>
                ))}
              </ul>
            </div>

            <div className="hidden overflow-hidden rounded-xl border border-slate-200 lg:block">
              <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600" aria-hidden="true">
                {HARI.map((h) => <span key={h} className="px-2 py-2.5">{h}</span>)}
              </div>
              <ol className="-mb-px -mr-px grid grid-cols-7">
                {Array.from({ length: kosong }, (_, i) => <li key={`a${i}`} aria-hidden="true" className="border-b border-r border-slate-200 bg-slate-50" />)}
                {tanggal.map((t) => {
                  const isiHari = perHari[t] || [];
                  const hariIni = t === data.hari_ini;
                  return (
                    <li key={t} aria-current={hariIni ? 'date' : undefined} className="min-h-28 min-w-0 space-y-1 border-b border-r border-slate-200 p-1.5">
                      <time dateTime={t} aria-label={formatTanggal(t)}
                        className={`inline-flex h-6 min-w-6 items-center justify-center rounded-md px-1 font-mono text-xs ${hariIni ? 'bg-slate-900 font-semibold text-white' : 'text-slate-600'}`}>
                        {Number(t.slice(8))}
                      </time>
                      {isiHari.slice(0, MUAT).map((p) => <Kartu key={p.id} p={p} />)}
                      {isiHari.length > MUAT && (
                        <details className="space-y-1">
                          <summary className="cursor-pointer rounded px-1 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100">{isiHari.length - MUAT} lainnya</summary>
                          {isiHari.slice(MUAT).map((p) => <Kartu key={p.id} p={p} />)}
                        </details>
                      )}
                    </li>
                  );
                })}
                {Array.from({ length: sisa }, (_, i) => <li key={`z${i}`} aria-hidden="true" className="border-b border-r border-slate-200 bg-slate-50" />)}
              </ol>
            </div>

            <ol className="space-y-5 lg:hidden">
              {Object.entries(perHari).map(([t, isiHari]) => (
                <li key={t}>
                  <h3 className="border-b border-slate-300 pb-2 text-sm font-semibold">{formatTanggal(t)}{t === data.hari_ini && ' (hari ini)'}</h3>
                  <ul className="divide-y divide-slate-200">
                    {isiHari.map((p) => <Baris key={p.id} p={p} keterangan={p.terlambat && 'Lewat target'} />)}
                  </ul>
                </li>
              ))}
            </ol>
          </section>
        </div>
      )}
    </AdminLayout>
  );
}
