import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ArrowForward from '@mui/icons-material/ArrowForward';
import ContentCopy from '@mui/icons-material/ContentCopyOutlined';
import CancelOutlined from '@mui/icons-material/CancelOutlined';
import Check from '@mui/icons-material/Check';
import Add from '@mui/icons-material/Add';
import MainLayout from '../components/templates/MainLayout';
import { useTracking } from '../hooks/useTracking';
import { PENDING_ORDER, keteranganPengiriman, keteranganSelesai } from '../utils/formatters';

function Receipt({ resi }) {
  const [copyState, setCopyState] = useState('');
  const { data, error, trackOrder } = useTracking();

  useEffect(() => {
    if (resi) trackOrder(resi);
  }, [resi, trackOrder]);

  useEffect(() => {
    if (copyState !== 'copied') return;
    const timer = setTimeout(() => setCopyState(''), 2500);
    return () => clearTimeout(timer);
  }, [copyState]);

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(resi);
      setCopyState('copied');
    } catch {
      setCopyState('failed');
    }
  }

  const pending = data?.status_pemesanan === PENDING_ORDER;
  const cancelled = data?.status_pemesanan === 'Dibatalkan';
  const heading = !resi ? 'Nomor resi tidak tersedia' : cancelled ? 'Pesanan dibatalkan' : pending ? 'Menunggu konfirmasi admin' : data?.status_pemesanan || 'Status pesanan';
  const selesai = keteranganSelesai(data);
  const details = data && [
    ['Tanggal masuk', data.tanggal_masuk && new Date(data.tanggal_masuk).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })],
    [selesai?.label, selesai?.nilai],
    ['Jenis pakaian', data.kategori_pakaian],
    ['Bahan', data.jenis_bahan],
    ['Warna', data.warna_kain],
    ['Pengiriman', keteranganPengiriman(data)],
    ['Jumlah', data.total_pcs && data.total_pcs.toLocaleString('id-ID') + ' pcs'],
  ];

  return (
    <section aria-labelledby="receipt-title" className="max-w-5xl mx-auto my-3 sm:my-10 lg:my-16">
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden grid lg:grid-cols-[1.45fr_1fr]">
        <div className="p-5 sm:p-9 lg:p-10 min-w-0">
          {cancelled ? (
            <p className="flex items-center gap-2 text-sm font-semibold text-rose-800 mb-4">
              <CancelOutlined fontSize="small" /> Status pesanan
            </p>
          ) : data && (
            <p className="flex items-center gap-2 text-sm font-semibold text-emerald-800 mb-4">
              <span className="grid place-items-center rounded-full bg-emerald-100 w-7 h-7"><Check fontSize="small" /></span>
              Pesanan tersimpan
            </p>
          )}
          <h1 id="receipt-title" className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight text-slate-950" aria-live="polite">{heading}</h1>
          <div className="mt-3 break-words text-sm leading-relaxed text-slate-600">
            {!resi ? 'Buka riwayat pesanan untuk menemukan nomor resi Anda.'
              : error ? 'Status belum bisa ditampilkan. Periksa nomor resi di riwayat pesanan atau coba lagi.'
              : !data ? 'Memeriksa status pesanan…'
              : pending ? 'Admin akan memeriksa desain dan ketersediaan bahan. Produksi dimulai setelah pesanan disetujui.'
              : cancelled ? <><strong>Alasan pembatalan</strong><br />{data.alasan_batal || 'Hubungi admin untuk informasi lebih lanjut.'}</>
              : 'Buka pelacakan untuk melihat perkembangan pesanan Anda.'}
          </div>
          {resi && (
            <div className="my-6 bg-slate-900 rounded-xl p-4 sm:p-5 text-white">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-300 mb-1">Nomor resi</p>
                  <code className="font-mono font-semibold text-xl sm:text-2xl select-all break-all">{resi}</code>
                </div>
                <button type="button" onClick={copyNumber} aria-live="polite"
                  className="inline-flex items-center justify-center gap-2 min-h-11 px-3 rounded-lg text-sm font-medium border border-slate-400 hover:bg-slate-700 focus-visible:outline-amber-400">
                  {copyState === 'copied' ? <><Check fontSize="small" /> Tersalin</> : <><ContentCopy sx={{ fontSize: 17 }} /> Salin resi</>}
                </button>
              </div>
              {copyState === 'failed' && <p role="alert" className="mt-3 text-sm">Pilih nomor resi di atas dan salin secara manual.</p>}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3 text-sm font-semibold mt-6">
            {resi && <Link to={`/lacak?resi=${encodeURIComponent(resi)}`} className="inline-flex items-center justify-center gap-3 rounded-lg min-h-12 px-4 bg-amber-500 text-slate-950 hover:bg-amber-400">
              Lacak pesanan <ArrowForward fontSize="small" />
            </Link>}
            <Link to="/riwayat" className="inline-flex items-center justify-center rounded-lg min-h-12 px-4 border border-slate-500 hover:bg-slate-50">Riwayat pesanan</Link>
          </div>
        </div>
        {details ? (
          <aside className="bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-200 p-5 sm:p-9 lg:p-10 min-w-0">
            <h2 className="text-lg font-bold tracking-tight">Rincian pesanan</h2>
            <dl className="mt-4 divide-y divide-slate-200 text-sm">
              {details.map(([label, value]) => value && (
                <div key={label} className="grid sm:grid-cols-[35%_1fr] gap-x-3 gap-y-1 py-3">
                  <dt className="text-slate-600">{label}</dt>
                  <dd className="font-semibold tabular-nums break-words sm:text-right">{value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        ) : (
          <aside className="bg-slate-50 flex flex-col justify-center items-start gap-3 p-5 sm:p-9 text-sm text-slate-600">
            <h2 className="text-lg text-slate-900 font-bold">Pelacakan pesanan</h2>
            <p>Gunakan nomor resi untuk memeriksa keputusan admin dan tahap produksi.</p>
            {error && <button className="underline min-h-11 font-semibold" onClick={() => trackOrder(resi)}>Coba lagi</button>}
          </aside>
        )}
      </div>
      <div className="flex justify-center mt-4">
        <Link to="/pesan" className="inline-flex items-center gap-2 text-sm min-h-11 font-medium text-slate-600 hover:text-slate-950 hover:underline">
          <Add fontSize="small" /> Buat pesanan baru
        </Link>
      </div>
    </section>
  );
}

export default function SuksesPage() {
  const [params] = useSearchParams();
  const code = params.get('resi')?.trim().toUpperCase() || '';
  const resi = /^RG-\d{4}-\d{4}$/.test(code) ? code : '';
  return <MainLayout><Receipt key={resi} resi={resi} /></MainLayout>;
}
