import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import Kata from '../components/atoms/Kata';
import { IkonCek, IkonJarum, IkonLonceng, IkonSalin, jenisProduk } from '../components/atoms/ikon';
import { gayaKain } from '../components/molecules/AdeganLacak';
import BayarOnline from '../components/molecules/BayarOnline';
import Busana from '../components/molecules/Busana';
import { TepiJahit } from '../components/molecules/LabelJahit';
import Tenunan, { anyamanKain } from '../components/molecules/Tenunan';
import MainLayout from '../components/templates/MainLayout';
import { useTerlihat } from '../hooks/useTerlihat';
import { useTracking } from '../hooks/useTracking';
import { pesananService } from '../services/pesananService';
import { PENDING_ORDER, keteranganPengiriman, keteranganSelesai } from '../utils/formatters';
import Button from '../components/atoms/Button';
import { formatRupiah } from '../constants/orderOptions';

/** Langkah sesudah pesanan masuk. Potongan baju di langkah terakhir terjahit begitu bagiannya masuk layar. */
function SetelahIni({ jenis, warna, hari }) {
  const [ref, terlihat] = useTerlihat(0.45);
  const baju = { jenis, warna, logo: false, viewBox: '-10 20 420 400' };
  const langkah = [
    ['Admin memeriksa pesanan', 'Desain dan ketersediaan bahan dicek dulu.', <Busana {...baju} tahap={0} />],
    ['Anda dikabari', 'Persetujuan dan target selesai muncul di notifikasi serta halaman Pesanan Saya.', <IkonLonceng />],
    ['Produksi dimulai', hari ? `Sekitar ${hari} hari kerja setelah disetujui.` : 'Setelah pesanan disetujui.', <Busana {...baju} tahap={terlihat ? 4 : 1} />],
  ];
  return (
    <section aria-labelledby="setelah-title" className="bg-white pt-14 lg:pt-20">
      <h2 id="setelah-title" className="kata-gulir mx-auto max-w-7xl px-4 font-display text-4xl font-bold tracking-tight sm:px-6 lg:px-8 lg:text-5xl"><Kata>Setelah ini</Kata></h2>
      <ol ref={ref} data-terlihat={terlihat || undefined} className="sukses-langkah">
        {langkah.map(([judul, isi, gambar], i) => (
          <li key={judul} style={{ '--i': i }}>
            <div aria-hidden="true" className="sukses-gambar">{gambar}</div>
            <h3 className="font-display text-2xl font-bold leading-tight tracking-tight lg:text-3xl">{i + 1}. {judul}</h3>
            <p className="mt-2 max-w-sm text-base leading-relaxed">{isi}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Pilihan bayar langsung setelah pesanan terkirim. Hanya tampil untuk pemiliknya, dari halaman formulir. */
function BayarSekarang({ id }) {
  const [order, setOrder] = useState(null);
  const muat = useCallback(() => pesananService.getDetail(id).then(({ data }) => setOrder(data)), [id]);
  // Kalau gagal dimuat, pembayaran tetap ada di Pesanan Saya.
  useEffect(() => { muat().catch(() => {}); }, [muat]);
  if (!order?.bayar_online) return null;
  return (
    <section aria-labelledby="bayar-title" className="mt-7 border-t-2 border-dashed border-amber-500 pt-5 text-[15px] leading-6">
      <h2 id="bayar-title" className="font-display text-2xl font-bold tracking-tight">Bayar sekarang</h2>
      <p className="mt-1 text-slate-700">Total pesanan <strong className="font-semibold tabular-nums text-slate-950">{formatRupiah(order.tagihan.harga_final)}</strong>, belum termasuk ongkos kirim. Bisa juga dibayar nanti dari Pesanan Saya.</p>
      <BayarOnline order={order} onSaved={muat} />
    </section>
  );
}

function Receipt({ resi }) {
  const id = useLocation().state?.id;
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
  const jenis = jenisProduk(data?.kategori_pakaian);

  return (
    <div className="sukses" style={gayaKain(data?.warna_kain)}>
      <section aria-labelledby="receipt-title" className="sukses-kepala">
        <div aria-hidden="true" className="sukses-kain">
          <Tenunan anyaman="polos" warna="#475569" className="lacak-kain" />
          {data && (
            <div className="sukses-gelar">
              <Tenunan anyaman={anyamanKain(data.jenis_bahan)} warna="var(--kain)" className="lacak-kain" />
              <span className="sukses-kain-dua" />
            </div>
          )}
        </div>
        <div className="sukses-label" style={{ '--jadi': data && !cancelled ? 1 : 0 }}>
          <TepiJahit />
          <h1 key={heading} id="receipt-title" className="kata-muat font-display text-[2rem] font-bold leading-[1.1] tracking-tight sm:text-5xl"><Kata>{heading}</Kata></h1>
          <div aria-live="polite" className="mt-2 max-w-prose break-words text-base leading-relaxed text-slate-800">
            {!resi ? 'Buka Pesanan Saya untuk menemukan nomor resi Anda.'
              : error ? 'Pesanan Anda tetap tersimpan. Coba lagi, atau lihat statusnya di Pesanan Saya.'
              : !data ? 'Memeriksa status pesanan…'
              : pending ? 'Simpan nomor resi ini untuk melacak pesanan kapan saja.'
              : cancelled ? <><strong className="font-semibold text-slate-950">Alasan pembatalan:</strong> {data.alasan_batal || 'Hubungi admin untuk informasi lebih lanjut.'}</>
              : 'Buka pelacakan untuk melihat perkembangan pesanan Anda.'}
          </div>
          {resi && (
            <>
              <p className="mt-6 text-[15px] text-slate-700">Nomor resi</p>
              <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                <span className="sukses-resi">
                  <code className="label-nomor block select-all whitespace-nowrap font-display font-bold tabular-nums">{resi}</code>
                  <IkonJarum aria-hidden="true" className="label-jarum absolute bottom-0" />
                </span>
                <button type="button" onClick={copyNumber} aria-live="polite" className="tombol tombol-secondary tombol-lg gap-2">
                  {copyState === 'copied' ? <><IkonCek className="tombol-cek" /> Tersalin</> : <><IkonSalin sx={{ fontSize: 17 }} /> Salin resi</>}
                </button>
              </div>
              {copyState === 'failed' && <p role="alert" className="mt-2 text-[15px] text-slate-800">Pilih nomor resi di atas dan salin secara manual.</p>}
            </>
          )}
          {id && !cancelled && <BayarSekarang id={id} />}
          <div className="mt-7 flex flex-wrap gap-3">
            {error && <button type="button" className="tombol tombol-primary tombol-lg" onClick={() => trackOrder(resi)}>Coba lagi</button>}
            {resi && <Button as={Link} to={`/lacak?resi=${encodeURIComponent(resi)}`} variant="accent" size="lg">Lacak pesanan</Button>}
            <Link to="/riwayat" className="tombol tombol-secondary tombol-lg">Pesanan Saya</Link>
          </div>
        </div>
        <div className="sukses-baju">
          <Busana key={jenis} jenis={jenis} warna={data?.warna_kain} logo={false} gantungan viewBox="20 -4 360 404" preserveAspectRatio="xMidYMin meet"
            label={jenis && `Gambaran ${data.kategori_pakaian}, warna ${data.warna_kain}`} />
        </div>
      </section>

      {pending && <SetelahIni jenis={jenis || 'kemeja'} warna={data.warna_kain} hari={data.estimasi_hari} />}

      {details && (
        <section aria-labelledby="rincian-title" className="sukses-rincian">
          <div>
            <h2 id="rincian-title" className="kata-gulir font-display text-4xl font-bold tracking-tight lg:text-5xl"><Kata>Rincian pesanan</Kata></h2>
            <Link to="/pesan" className="tombol tombol-secondary tombol-lg mt-6">Buat pesanan baru</Link>
          </div>
          <dl className="border-t-2 border-dashed border-amber-500 text-base leading-7 lg:text-lg">
            {details.map(([label, value]) => label && value && (
              <div key={label} className="muncul grid gap-x-6 border-b border-slate-300 py-3.5 sm:grid-cols-[11rem_minmax(0,1fr)]">
                <dt className="text-slate-700">{label}</dt>
                <dd className="break-words font-semibold tabular-nums text-slate-950">{value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}
    </div>
  );
}

export default function SuksesPage() {
  const [params] = useSearchParams();
  const code = params.get('resi')?.trim().toUpperCase() || '';
  const resi = /^RG-\d{4}-\d{4}$/.test(code) ? code : '';
  return <MainLayout fullWidth><Receipt key={resi} resi={resi} /></MainLayout>;
}
