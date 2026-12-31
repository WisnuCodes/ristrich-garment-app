import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Kata from '../components/atoms/Kata';
import { IkonCek, IkonPanahKanan, IkonSalin } from '../components/atoms/ikon';
import { gayaKain } from '../components/molecules/AdeganLacak';
import LabelResi from '../components/molecules/LabelResi';
import PanggungPesan from '../components/organisms/PanggungPesan';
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
  let heading = 'Pesanan terkirim';
  if (!resi) heading = 'Nomor resi tidak tersedia';
  else if (error) heading = 'Status belum bisa dimuat';
  else if (cancelled) heading = 'Pesanan dibatalkan';
  else if (data && !pending) heading = data.status_pemesanan;
  const selesai = keteranganSelesai(data);
  const details = data && [
    ['Pakaian', data.kategori_pakaian],
    ['Bahan', data.jenis_bahan],
    ['Warna', data.warna_kain?.replace(/ \(#[0-9A-Fa-f]{6}\)/g, '')],
    ['Jumlah', data.total_pcs && data.total_pcs.toLocaleString('id-ID') + ' pcs'],
    ['Pengiriman', keteranganPengiriman(data)],
    [!pending && selesai?.label, selesai?.nilai],
    ['Tanggal masuk', data.tanggal_masuk && new Date(data.tanggal_masuk).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })],
  ];
  const langkah = pending && [
    ['Admin memeriksa pesanan', 'Desain, ketersediaan bahan, dan harga dicek dulu.'],
    ['Anda dikabari', 'Persetujuan dan harga final muncul di notifikasi serta halaman Pesanan Saya.'],
    ['Produksi dimulai', data.estimasi_hari ? `Sekitar ${data.estimasi_hari} hari kerja setelah disetujui.` : 'Setelah pesanan disetujui.'],
  ];

  return (
    <section aria-labelledby="receipt-title" className="pesan" style={gayaKain(data?.warna_kain)}>
      <div className="pesan-isi">
        <h1 key={heading} id="receipt-title" className="kata-muat font-display text-4xl font-bold leading-[1.1] tracking-tight text-slate-950 lg:text-[3.25rem]"><Kata>{heading}</Kata></h1>
        <div aria-live="polite" className="mt-3 max-w-prose break-words text-base leading-relaxed text-slate-800">
          {!resi ? 'Buka Pesanan Saya untuk menemukan nomor resi Anda.'
            : error ? 'Pesanan Anda tetap tersimpan. Coba lagi, atau lihat statusnya di Pesanan Saya.'
            : !data ? 'Memeriksa status pesanan…'
            : pending ? 'Simpan nomor resi ini untuk melacak pesanan kapan saja.'
            : cancelled ? <><strong className="font-semibold text-slate-950">Alasan pembatalan:</strong> {data.alasan_batal || 'Hubungi admin untuk informasi lebih lanjut.'}</>
            : 'Buka pelacakan untuk melihat perkembangan pesanan Anda.'}
        </div>
        {resi && (
          <div className="max-w-xl">
            <LabelResi resi={resi}>
              <button type="button" onClick={copyNumber} aria-live="polite" className="tombol tombol-md gap-2 border-slate-400 hover:bg-slate-700">
                {copyState === 'copied' ? <><IkonCek className="tombol-cek" /> Tersalin</> : <><IkonSalin sx={{ fontSize: 17 }} /> Salin resi</>}
              </button>
            </LabelResi>
            {copyState === 'failed' && <p role="alert" className="mb-6 text-[15px] text-slate-800">Pilih nomor resi di atas dan salin secara manual.</p>}
          </div>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          {error && <button type="button" className="tombol tombol-primary tombol-lg" onClick={() => trackOrder(resi)}>Coba lagi</button>}
          {resi && <Link to={`/lacak?resi=${encodeURIComponent(resi)}`} className="tombol tombol-accent tombol-lg gap-2">Lacak pesanan <IkonPanahKanan fontSize="small" /></Link>}
          <Link to="/riwayat" className="tombol tombol-secondary tombol-lg">Pesanan Saya</Link>
        </div>

        {langkah && (
          <>
            <h2 className="mt-12 font-display text-2xl font-bold tracking-tight">Setelah ini</h2>
            <ol className="pesan-siap mt-5">
              {langkah.map(([judul, isi], i) => (
                <li key={judul} className="muncul">
                  <span aria-hidden="true" className="pesan-nomor">{i + 1}</span>
                  <div>
                    <h3 className="text-base font-semibold">{judul}</h3>
                    <p className="text-[15px] leading-6 text-slate-700">{isi}</p>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}

        {details && (
          <>
            <h2 className="mt-12 font-display text-2xl font-bold tracking-tight">Rincian pesanan</h2>
            <dl className="mt-4 border-t-2 border-slate-950 text-[15px] leading-6">
              {details.map(([label, value]) => label && value && (
                <div key={label} className="grid gap-x-4 border-b border-slate-200 py-2.5 sm:grid-cols-[10rem_minmax(0,1fr)]">
                  <dt className="text-slate-700">{label}</dt>
                  <dd className="break-words font-semibold tabular-nums text-slate-950">{value}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
        <Link to="/pesan" className="mt-6 inline-flex min-h-11 items-center text-[15px] font-semibold text-slate-950 underline underline-offset-4">Buat pesanan baru</Link>
      </div>
      <PanggungPesan kategori={data?.kategori_pakaian} warna={data?.warna_kain} bahan={data?.jenis_bahan} tampil />
    </section>
  );
}

export default function SuksesPage() {
  const [params] = useSearchParams();
  const code = params.get('resi')?.trim().toUpperCase() || '';
  const resi = /^RG-\d{4}-\d{4}$/.test(code) ? code : '';
  return <MainLayout fullWidth><Receipt key={resi} resi={resi} /></MainLayout>;
}
