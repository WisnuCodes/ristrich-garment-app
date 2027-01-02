import { useState } from 'react';
import { Link } from 'react-router-dom';
import Dialog from '@mui/material/Dialog';
import useMediaQuery from '@mui/material/useMediaQuery';
import { IkonTutup } from '../atoms/ikon';
import Button from '../atoms/Button';
import BajuPesanan from '../molecules/BajuPesanan';
import BentangPesanan from '../molecules/BentangPesanan';
import BayarOnline from '../molecules/BayarOnline';
import BenangTahap from '../molecules/BenangTahap';
import BagianDetail, { DaftarRincian } from '../molecules/BagianDetail';
import DokumenPesanan from '../molecules/DokumenPesanan';
import RincianPakaian from '../molecules/RincianPakaian';
import KelolaPesanan from './KelolaPesanan';
import GaransiPesanan from './GaransiPesanan';
import UlasanPesanan from './UlasanPesanan';
import { formatRupiah } from '../../constants/orderOptions';
import { pesananService } from '../../services/pesananService';
import { cekResiLink, formatTanggal, getStatusTheme, keteranganPengiriman, keteranganSelesai } from '../../utils/formatters';

const TANGGAL = { day: 'numeric', month: 'long', year: 'numeric' };
const TAUTAN = 'font-semibold text-slate-900 underline decoration-slate-400 underline-offset-4 hover:decoration-slate-900';

function Tagihan({ order, onSaved, onTanya }) {
  const { harga_final, dp_nominal, dp_tanggal, lunas_tanggal, sisa } = order.tagihan;
  const keteranganBayar = order.status_pemesanan === 'Selesai'
    ? 'Pakaian sudah selesai, jadi sisa tagihan sudah bisa dilunasi.'
    : dp_tanggal ? 'Pelunasan dibayar setelah pakaian lolos QC dan siap dikirim.' : 'DP dibayar saat pesanan disepakati.';
  const bayar = lunas_tanggal && !dp_tanggal
    ? [['Pelunasan', harga_final, lunas_tanggal]]
    : [['DP 50%', dp_nominal, dp_tanggal], ['Pelunasan', harga_final - dp_nominal, lunas_tanggal]];
  return (
    <BagianDetail judul="Tagihan">
      <p className="font-display text-3xl font-bold tracking-tight text-slate-950 tabular-nums">{formatRupiah(lunas_tanggal ? harga_final : sisa)}</p>
      <p className="mt-1 text-slate-600 tabular-nums">{lunas_tanggal ? 'Lunas, tidak ada sisa tagihan.' : `Sisa tagihan dari harga final ${formatRupiah(harga_final)}`}</p>
      <ol className="mt-4 grid gap-1" style={{ gridTemplateColumns: `repeat(${bayar.length}, minmax(0, 1fr))` }}>
        {bayar.map(([nama, nominal, tanggal], i) => (
          <li key={nama} data-sudah={tanggal || undefined} className="bayar min-w-0" style={{ '--i': i }}>
            <p className="mt-2 font-semibold text-slate-950">{nama}</p>
            <p className="tabular-nums">{formatRupiah(nominal)}</p>
            <p className="text-[13px] leading-5 text-slate-600 tabular-nums">{tanggal ? `Diterima ${formatTanggal(tanggal, TANGGAL)}` : 'Belum dibayar'}</p>
          </li>
        ))}
      </ol>
      <BayarOnline order={order} onSaved={onSaved} />
      {!lunas_tanggal && order.status_pemesanan !== 'Dibatalkan' && (
        <p className="mt-4 text-slate-600">
          {keteranganBayar}{' '}
          <button type="button" className={TAUTAN} onClick={() => onTanya(`Halo Admin, saya ingin menanyakan pembayaran pesanan ${order.kode_resi}: `)}>Tanya cara pembayaran</button>
        </p>
      )}
    </BagianDetail>
  );
}

function PerkiraanBiaya({ order }) {
  return (
    <BagianDetail judul="Perkiraan biaya">
      <DaftarRincian
        angka
        baris={[
          ['Per pcs', formatRupiah(order.estimasi_harga_satuan)],
          ['DP 50%', formatRupiah(Math.ceil(order.estimasi_total / 2))],
          ['Total', formatRupiah(order.estimasi_total)],
        ]}
      />
      <p className="mt-2 text-slate-600">Harga final ditetapkan admin. DP dibayar saat pesanan disepakati, sisanya setelah pakaian lolos QC dan siap dikirim.</p>
    </BagianDetail>
  );
}

function Pengiriman({ order }) {
  const { nomor_resi_ekspedisi: resi } = order;
  return (
    <BagianDetail judul="Pengiriman">
      <DaftarRincian
        baris={[
          ['Status', keteranganPengiriman(order)],
          ['Dikirim', order.diterima_tanggal && order.dikirim_tanggal && formatTanggal(order.dikirim_tanggal)],
          ['Ekspedisi', order.ekspedisi],
          ['Nomor resi', resi && (
            <>
              <span className="select-all">{resi}</span>
              <a className={`block w-fit ${TAUTAN}`} href={cekResiLink(resi)} target="_blank" rel="noopener noreferrer">Lacak di cekresi.com</a>
            </>
          )],
          ['Penerima', order.nama_penerima, order.telepon_penerima],
          ['Alamat', order.alamat_pengiriman && <span className="whitespace-pre-line font-normal text-slate-700">{order.alamat_pengiriman}</span>],
        ]}
      />
    </BagianDetail>
  );
}

function Desain({ order }) {
  const [keadaan, setKeadaan] = useState(null);
  const unduh = async () => {
    setKeadaan('proses');
    try {
      await pesananService.unduhDesain(order);
      setKeadaan(null);
    } catch {
      setKeadaan('gagal');
    }
  };
  return (
    <BagianDetail judul="Desain">
      <Button variant="secondary" loading={keadaan === 'proses'} onClick={unduh}>Unduh desain</Button>
      {keadaan === 'gagal' && <p role="alert" className="mt-2 text-rose-800">Desain gagal diunduh. Coba lagi.</p>}
    </BagianDetail>
  );
}

/** Baju, status, dan jadwal pesanan. Di layar lebar tetap di kiri sementara rinciannya digulir. */
function RingkasanStatus({ order }) {
  const selesai = keteranganSelesai(order);
  const batal = order.status_pemesanan === 'Dibatalkan';
  return (
    <div className="pesanan-status">
      <BentangPesanan bahan={order.jenis_bahan} warna={order.warna_kain}><BajuPesanan order={order} langsung /></BentangPesanan>
      <div className="px-5 py-5 text-sm leading-6 text-slate-700 sm:px-6">
        <p className={`font-display text-2xl font-bold leading-tight tracking-tight ${batal ? 'text-rose-800' : 'text-slate-950'}`}>{getStatusTheme(order.status_pemesanan).label}</p>
        {batal && (
          <p className="mt-2"><strong className="font-semibold text-slate-950">{order.dibatalkan_oleh === 'pelanggan' ? 'Anda membatalkan pesanan ini.' : 'Dibatalkan admin.'}</strong>{order.alasan_batal && ` Alasan: ${order.alasan_batal}`}</p>
        )}
        {selesai && <p className="mt-1">{selesai.label}: <strong className="font-semibold text-slate-950 tabular-nums">{selesai.nilai}</strong></p>}
        {selesai?.catatan && <p>{selesai.catatan}</p>}
        <p>Dipesan {formatTanggal(order.created_at, TANGGAL)}</p>
        {!batal && <div className="mt-4"><BenangTahap order={order} tegak /></div>}
      </div>
    </div>
  );
}

/** Detail pesanan milik pelanggan. `onTanya` membuka chat dengan kalimat awal. */
export default function DetailPesanan({ order, onClose, onSaved, onTanya }) {
  const hp = useMediaQuery('(max-width: 639px)');
  const batal = order.status_pemesanan === 'Dibatalkan';
  const kelola = <KelolaPesanan order={order} onSaved={onSaved} onTanya={onTanya} />;

  return (
    <Dialog
      open
      onClose={onClose}
      fullScreen={hp}
      transitionDuration={0}
      aria-labelledby="detail-judul"
      PaperProps={{ sx: { borderRadius: hp ? 0 : '16px', width: '100%', maxWidth: hp ? 'none' : '1080px', maxHeight: hp ? 'none' : 'calc(100% - 48px)', m: hp ? 0 : 3, overflow: 'hidden' } }}
    >
      <header className="flex shrink-0 items-center gap-3 border-b border-slate-200 py-3 pl-5 pr-2 sm:pl-6 sm:pr-3">
        <div className="min-w-0 flex-1">
          <h2 id="detail-judul" className="font-display text-2xl font-bold leading-tight tracking-tight text-slate-950 tabular-nums">{order.kode_resi}</h2>
          <p className="text-sm text-slate-600">{order.kategori_pakaian}, {order.total_pcs} pcs</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Tutup detail pesanan" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-slate-700 hover:bg-slate-100"><IkonTutup /></button>
      </header>

      <div className="pesanan-detail">
        <RingkasanStatus order={order} />
        <div tabIndex={0} role="group" aria-label="Isi detail pesanan" className="pesanan-isi">
          {order.bisa_batal && kelola}
          {order.tagihan
            ? <Tagihan order={order} onSaved={onSaved} onTanya={onTanya} />
            : order.estimasi_total > 0 && !batal && <PerkiraanBiaya order={order} />}
          <BagianDetail judul="Pakaian"><RincianPakaian order={order} /></BagianDetail>
          {order.file_desain && <Desain order={order} />}
          <Pengiriman order={order} />
          {Object.keys(order.dokumen || {}).length > 0 && (
            <BagianDetail judul="Dokumen"><DokumenPesanan order={order} /></BagianDetail>
          )}
          <UlasanPesanan order={order} onSaved={onSaved} />
          <GaransiPesanan order={order} onSaved={onSaved} />
          {!order.bisa_batal && kelola}
        </div>
      </div>

      <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-slate-200 bg-white px-5 py-3 max-sm:[&>*]:flex-auto max-sm:[&>*]:px-3 sm:px-6">
        <Button variant="secondary" size="lg" component={Link} to={`/lacak?resi=${encodeURIComponent(order.kode_resi)}`}>Lacak resi</Button>
        <Button size="lg" onClick={() => onTanya(`Halo Admin, saya ingin menanyakan pesanan ${order.kode_resi}: `)}>Tanya lewat chat</Button>
      </footer>
    </Dialog>
  );
}
