import { Link } from 'react-router-dom';
import Button from '../atoms/Button';
import BajuPesanan from '../molecules/BajuPesanan';
import BentangPesanan from '../molecules/BentangPesanan';
import BenangTahap from '../molecules/BenangTahap';
import WarnaKain from '../molecules/WarnaKain';
import { StatusKlaim } from '../molecules/RincianKlaim';
import { formatRupiah } from '../../constants/orderOptions';
import { useTerlihat } from '../../hooks/useTerlihat';
import { daftarUkuran, formatTanggal, getStatusTheme, keteranganPengiriman, keteranganSelesai } from '../../utils/formatters';

const TANGGAL = { day: 'numeric', month: 'long', year: 'numeric' };

function Butir({ nama, catatan, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-slate-600">{nama}</dt>
      <dd className="mt-0.5 break-words font-semibold leading-snug text-slate-950">
        {children}
        {catatan && <span className="block text-sm font-normal text-slate-600 tabular-nums">{catatan}</span>}
      </dd>
    </div>
  );
}

function Keterangan({ order }) {
  if (order.status_pemesanan === 'Dibatalkan') {
    return <p>{order.dibatalkan_oleh === 'pelanggan' ? 'Anda membatalkan pesanan ini.' : 'Dibatalkan admin.'}{order.alasan_batal && ` Alasan: ${order.alasan_batal}`}</p>;
  }
  const selesai = keteranganSelesai(order);
  return (
    <>
      {order.status_step === 0 && <p>Admin sedang memeriksa desain dan ketersediaan bahan.</p>}
      {order.status_pemesanan === 'Selesai' && <p className="font-semibold text-slate-950">{keteranganPengiriman(order)}</p>}
      {selesai && <p>{selesai.label}: <strong className="font-semibold text-slate-950 tabular-nums">{selesai.nilai}</strong></p>}
      {selesai?.catatan && <p>{selesai.catatan}</p>}
    </>
  );
}

/** Satu pesanan di Pesanan Saya, selebar layar. Pesanan yang masih berjalan lebih tinggi dan menampilkan tahapnya. */
export default function KartuPesanan({ order, onBuka }) {
  const [kartu, terlihat] = useTerlihat(0.2);
  const { tagihan, garansi, status_pemesanan: status } = order;
  const batal = status === 'Dibatalkan';
  const berakhir = batal || status === 'Selesai';
  const judul = `pesanan-${order.id}`;

  return (
    <li ref={kartu} className="pesanan-kartu" data-berjalan={!berakhir || undefined} data-terlihat={terlihat || undefined}>
      {/* Klik di gambar hanya jalan pintas tetikus. Tombol Buka detail melakukan hal yang sama. */}
      <BentangPesanan bahan={order.jenis_bahan} warna={order.warna_kain} onClick={onBuka}><BajuPesanan order={order} mulai={terlihat} /></BentangPesanan>
      <article aria-labelledby={judul} className="pesanan-rinci">
        <p className="flex flex-wrap justify-between gap-x-6 text-slate-600">
          <span className="font-semibold text-slate-950 tabular-nums">{order.kode_resi}</span>
          <span className="tabular-nums">Dipesan {formatTanggal(order.created_at, TANGGAL)}</span>
        </p>
        <h2 id={judul} className={`mt-2 font-display font-bold leading-tight tracking-tight ${batal ? 'text-rose-800' : 'text-slate-950'} ${berakhir ? 'text-3xl' : 'text-4xl lg:text-5xl'}`}>
          {getStatusTheme(status).label}<span className="sr-only">, pesanan {order.kode_resi}</span>
        </h2>
        <div className="mt-2 max-w-3xl break-words text-base leading-relaxed text-slate-700 lg:text-lg"><Keterangan order={order} /></div>

        {!berakhir && order.status_step > 0 && <div className="mt-7"><BenangTahap order={order} mulai={terlihat} /></div>}

        <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))]">
          <Butir nama="Pakaian" catatan={daftarUkuran(order.rincian_ukuran).map((u) => u.join(' ')).join(', ')}>{order.kategori_pakaian}, <span className="whitespace-nowrap tabular-nums">{order.total_pcs} pcs</span></Butir>
          <Butir nama="Bahan">{order.jenis_bahan}</Butir>
          <Butir nama="Warna"><WarnaKain value={order.warna_kain} /></Butir>
          {tagihan && (
            <Butir nama="Pembayaran" catatan={!batal && tagihan.sisa > 0 && `Sisa ${formatRupiah(tagihan.sisa)}`}>{tagihan.status}</Butir>
          )}
          {garansi?.[0] && <Butir nama="Garansi"><StatusKlaim status={garansi[0].status} /></Butir>}
        </dl>

        <div className="mt-6 flex flex-wrap gap-2">
          <Button onClick={onBuka}>{order.bayar_online ? 'Detail dan pembayaran' : order.bisa_ulas && !order.ulasan ? 'Detail dan ulasan' : 'Buka detail'}<span className="sr-only"> {order.kode_resi}</span></Button>
          <Button variant="secondary" component={Link} to={`/lacak?resi=${encodeURIComponent(order.kode_resi)}`}>Lacak resi<span className="sr-only"> {order.kode_resi}</span></Button>
          {berakhir && <Button variant="secondary" component={Link} to={`/pesan?ulang=${order.id}`}>Pesan lagi<span className="sr-only"> seperti {order.kode_resi}</span></Button>}
        </div>
      </article>
    </li>
  );
}
