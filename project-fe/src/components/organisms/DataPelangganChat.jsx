import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { IkonJarum, IkonTutup, jenisProduk } from '../atoms/ikon';
import AdminButton from '../atoms/AdminButton';
import { gayaKain } from '../molecules/AdeganLacak';
import Busana from '../molecules/Busana';
import StatusBadge from '../molecules/StatusBadge';
import { useKabarBaru } from '../../hooks/useKabarBaru';
import { pesananService } from '../../services/pesananService';
import { PENDING_ORDER, formatNumber, formatTanggal } from '../../utils/formatters';

const TAMPIL = 4;
const TANGGAL = { day: 'numeric', month: 'long' };

/** Kalimat status pesanan untuk pelanggan. Admin bisa mengubahnya sebelum dikirim. */
export function kabarStatus(p) {
  const jalan = p.target_selesai ? `. Target selesainya ${formatTanggal(p.target_selesai, TANGGAL)}` : '';
  const isi = {
    [PENDING_ORDER]: 'sedang kami periksa. Kami kabari setelah disetujui',
    'Pesanan Diterima': `sudah disetujui dan menunggu giliran produksi${jalan}`,
    'Antrean Produksi': `sedang di antrean produksi${jalan}`,
    'Sedang Dipotong & Dijahit': `sedang dipotong dan dijahit${jalan}`,
    'QC & Finishing': `sedang diperiksa mutunya dan dirapikan${jalan}`,
    Dibatalkan: 'sudah dibatalkan',
  }[p.status_pemesanan];
  if (isi) return `Pesanan ${p.kode_resi} ${isi}.`;
  if (p.diterima_tanggal) return `Pesanan ${p.kode_resi} sudah ${p.metode_pengiriman === 'ambil' ? 'diambil' : 'diterima'} pada ${formatTanggal(p.diterima_tanggal, TANGGAL)}.`;
  if (p.metode_pengiriman === 'ambil') return `Pesanan ${p.kode_resi} sudah selesai dan siap diambil di workshop.`;
  if (!p.dikirim_tanggal) return `Pesanan ${p.kode_resi} sudah selesai dan sedang disiapkan untuk dikirim.`;
  return `Pesanan ${p.kode_resi} sudah dikirim${p.ekspedisi ? ` lewat ${p.ekspedisi}` : ''} pada ${formatTanggal(p.dikirim_tanggal, TANGGAL)}${p.nomor_resi_ekspedisi ? `, nomor resi pengiriman ${p.nomor_resi_ekspedisi}` : ''}.`;
}

function Pesanan({ p, urut, onKabar }) {
  const jenis = jenisProduk(p.kategori_pakaian);
  const batal = p.status_pemesanan === 'Dibatalkan';
  const jalan = !batal && p.status_step > 0 && p.status_step < 5;
  return (
    <li className="chat-pesanan" style={{ '--i': urut }}>
      <div className="flex gap-3">
        <span aria-hidden="true" className="pesanan-baju" data-batal={batal || undefined} style={gayaKain(p.warna_kain)}>
          <Busana jenis={jenis} warna={p.warna_kain} gantungan={!jenis} logo={false} viewBox="30 20 340 380" />
        </span>
        <div className="min-w-0 flex-1">
          <Link to={`/admin/pesanan?cari=${p.kode_resi}`} className="pesanan-resi">{p.kode_resi}</Link>
          <p className="mt-0.5 text-sm font-medium [overflow-wrap:anywhere]">{p.kategori_pakaian}</p>
          <p className="text-[13px] text-slate-600">{formatNumber(p.total_pcs)} pcs, {p.jenis_bahan}</p>
        </div>
      </div>
      {!batal && (
        <span aria-hidden="true" className="benang-kecil" data-jalan={jalan || undefined} style={{ '--p': `${(p.status_step || 0) * 20}%` }}><i /><b><IkonJarum /></b></span>
      )}
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <span>
          <StatusBadge status={p.status_pemesanan} />
          {jalan && p.target_selesai && <span className="mt-0.5 block text-[13px] text-slate-600">Target {formatTanggal(p.target_selesai, TANGGAL)}</span>}
        </span>
        <AdminButton compact onClick={() => onKabar(kabarStatus(p))}>Tulis kabar<span className="sr-only"> pesanan {p.kode_resi}</span></AdminButton>
      </div>
    </li>
  );
}

/** Data pelanggan di samping chat: kontak dan pesanannya, supaya admin menjawab tanpa berpindah halaman. */
export default function DataPelangganChat({ id, buka, onTutup, onKabar }) {
  const [data, setData] = useState(null);
  const [gagal, setGagal] = useState(false);
  const tutup = useRef(null);

  const muat = useCallback(async () => {
    setGagal(false);
    try {
      setData((await pesananService.getPelangganDetail(id)).data);
    } catch {
      setGagal(true);
    }
  }, [id]);

  useEffect(() => { muat(); }, [muat]);
  useKabarBaru(muat);
  useEffect(() => { if (buka) tutup.current.focus(); }, [buka]);

  const pesanan = data?.riwayat_pemesanan || [];
  return (
    <aside id="data-pelanggan" aria-label="Data pelanggan" className="chat-data" data-buka={buka || undefined} onKeyDown={(e) => e.key === 'Escape' && buka && onTutup()}>
      <div className="chat-data-kepala">
        <h2 className="text-base font-semibold">Data pelanggan</h2>
        <button ref={tutup} type="button" onClick={onTutup} aria-label="Tutup data pelanggan" className="chat-data-tutup"><IkonTutup /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">
        {gagal && <p role="alert" className="py-4 text-sm text-rose-800">Data pelanggan gagal dimuat. <button type="button" onClick={muat} className="min-h-6 font-semibold underline underline-offset-4">Coba lagi</button></p>}
        {!data && !gagal && <div role="status" className="chat-tunggu-data"><span className="sr-only">Memuat data pelanggan...</span><i /><i /><i /></div>}
        {data && (
          <>
            <dl className="chat-kontak">
              <div><dt>Telepon</dt><dd className="font-mono text-[13px]">{data.phone_number ? <a href={`tel:${data.phone_number}`}>{data.phone_number}</a> : 'Belum diisi'}</dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${data.email}`}>{data.email}</a></dd></div>
              {data.created_at && <div><dt>Terdaftar</dt><dd>{formatTanggal(data.created_at.replace(' ', 'T'), { ...TANGGAL, year: 'numeric' })}</dd></div>}
            </dl>
            <div className="mt-6 flex items-baseline justify-between gap-3">
              <h3 className="text-base font-semibold">Pesanan</h3>
              {pesanan.length > 0 && <span className="text-[13px] text-slate-600">{pesanan.length} pesanan, {formatNumber(data.total_pcs)} pcs</span>}
            </div>
            {pesanan.length ? (
              <ul>{pesanan.slice(0, TAMPIL).map((p, i) => <Pesanan key={p.id} p={p} urut={i} onKabar={onKabar} />)}</ul>
            ) : <p className="mt-2 text-sm text-slate-600">Pelanggan ini belum pernah memesan.</p>}
            {pesanan.length > TAMPIL && <AdminButton as={Link} to={`/admin/pesanan?cari=${encodeURIComponent(data.email)}`} compact>Lihat semua {pesanan.length} pesanan</AdminButton>}
          </>
        )}
      </div>
    </aside>
  );
}
