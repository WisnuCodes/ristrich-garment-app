import { useState } from 'react';
import { Link } from 'react-router-dom';
import Dialog from '@mui/material/Dialog';
import useMediaQuery from '@mui/material/useMediaQuery';
import Close from '@mui/icons-material/Close';
import Badge from '../atoms/Badge';
import Button from '../atoms/Button';
import StatusBadge from '../molecules/StatusBadge';
import BagianDetail, { DaftarRincian } from '../molecules/BagianDetail';
import DokumenPesanan from '../molecules/DokumenPesanan';
import RincianPakaian from '../molecules/RincianPakaian';
import KelolaPesanan from './KelolaPesanan';
import GaransiPesanan from './GaransiPesanan';
import UlasanPesanan from './UlasanPesanan';
import { formatRupiah } from '../../constants/orderOptions';
import { pesananService } from '../../services/pesananService';
import { cekResiLink, formatTanggal, keteranganPengiriman, keteranganSelesai } from '../../utils/formatters';

const TANGGAL = { day: 'numeric', month: 'long', year: 'numeric' };
const TAUTAN = 'font-semibold text-slate-900 underline decoration-slate-400 underline-offset-4 hover:decoration-slate-900';

function Tagihan({ order, onTanya }) {
  const { harga_final, dp_nominal, dp_tanggal, lunas_tanggal, sisa, status } = order.tagihan;
  const keteranganBayar = order.status_pemesanan === 'Selesai'
    ? 'Pakaian sudah selesai, jadi sisa tagihan sudah bisa dilunasi.'
    : dp_tanggal ? 'Pelunasan dibayar setelah pakaian lolos QC dan siap dikirim.' : 'DP dibayar saat pesanan disepakati.';
  return (
    <BagianDetail judul="Tagihan">
      <DaftarRincian
        angka
        baris={[
          ['Status', <Badge key="s" variant={lunas_tanggal ? 'success' : dp_tanggal ? 'primary' : 'warning'}>{status}</Badge>],
          ['Harga final', formatRupiah(harga_final)],
          (dp_tanggal || !lunas_tanggal) && ['DP 50%', formatRupiah(dp_nominal), dp_tanggal && `Diterima ${formatTanggal(dp_tanggal, TANGGAL)}`],
          lunas_tanggal && ['Pelunasan', 'Lunas', `Diterima ${formatTanggal(lunas_tanggal, TANGGAL)}`],
        ]}
      />
      {!lunas_tanggal && (
        <p className="mt-3 flex justify-between gap-4 border-t border-slate-200 pt-3 font-bold text-slate-900">
          Sisa tagihan <span className="text-base tabular-nums">{formatRupiah(sisa)}</span>
        </p>
      )}
      {!lunas_tanggal && order.status_pemesanan !== 'Dibatalkan' && (
        <p className="mt-2 text-slate-600">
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

/** Detail pesanan milik pelanggan. `onTanya` membuka chat dengan kalimat awal. */
export default function DetailPesanan({ order, onClose, onSaved, onTanya }) {
  const hp = useMediaQuery('(max-width: 639px)');
  const selesai = keteranganSelesai(order);
  const batal = order.status_pemesanan === 'Dibatalkan';
  const kelola = <KelolaPesanan order={order} onSaved={onSaved} onTanya={onTanya} />;

  return (
    <Dialog
      open
      onClose={onClose}
      fullScreen={hp}
      aria-labelledby="detail-judul"
      PaperProps={{ sx: { borderRadius: hp ? 0 : '16px', width: '100%', maxWidth: hp ? 'none' : '720px', overflow: 'hidden' } }}
    >
      <header className="flex shrink-0 items-start gap-3 border-b border-slate-200 py-4 pl-5 pr-2 sm:pl-6 sm:pr-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <h2 id="detail-judul" className="text-xl font-bold tracking-tight text-slate-900 tabular-nums">{order.kode_resi}</h2>
            <StatusBadge status={order.status_pemesanan} />
          </div>
          <p className="mt-1 text-sm text-slate-600">{order.kategori_pakaian}, {order.total_pcs} pcs</p>
        </div>
        <button type="button" onClick={onClose} aria-label="Tutup detail pesanan" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-slate-700 hover:bg-slate-100"><Close /></button>
      </header>

      <div tabIndex={0} role="group" aria-label="Isi detail pesanan" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 focus:outline-none sm:px-6">
        {batal && order.alasan_batal && (
          <p className="mt-5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm leading-6 text-rose-900"><strong>{order.dibatalkan_oleh === 'pelanggan' ? 'Anda membatalkan pesanan ini.' : 'Dibatalkan admin.'}</strong> Alasan: {order.alasan_batal}</p>
        )}
        <BagianDetail judul="Jadwal">
          <DaftarRincian baris={[
            ['Dipesan', formatTanggal(order.created_at)],
            selesai && [selesai.label, selesai.nilai, selesai.catatan],
          ]} />
        </BagianDetail>
        {order.bisa_batal && kelola}
        <BagianDetail judul="Pakaian"><RincianPakaian order={order} /></BagianDetail>
        {order.file_desain && <Desain order={order} />}
        {order.tagihan
          ? <Tagihan order={order} onTanya={onTanya} />
          : order.estimasi_total > 0 && !batal && <PerkiraanBiaya order={order} />}
        {Object.keys(order.dokumen || {}).length > 0 && (
          <BagianDetail judul="Dokumen"><DokumenPesanan order={order} /></BagianDetail>
        )}
        <Pengiriman order={order} />
        <GaransiPesanan order={order} onSaved={onSaved} />
        <UlasanPesanan order={order} onSaved={onSaved} />
        {!order.bisa_batal && kelola}
      </div>

      <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-slate-200 bg-white px-5 py-3 sm:px-6">
        <Button variant="secondary" size="lg" component={Link} to={`/lacak?resi=${encodeURIComponent(order.kode_resi)}`}>Lacak pesanan</Button>
        <Button size="lg" onClick={() => onTanya(`Halo Admin, saya ingin menanyakan pesanan ${order.kode_resi}: `)}>Tanya lewat chat</Button>
      </footer>
    </Dialog>
  );
}
