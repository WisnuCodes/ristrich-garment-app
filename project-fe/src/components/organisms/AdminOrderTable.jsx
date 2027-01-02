import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { IkonCari, IkonCek, IkonHapus, IkonJarum, IkonLainnya, IkonLihat, IkonTruk, IkonTutup, IkonUang, IkonUbahStatus, IkonUnduh, jenisProduk } from '../atoms/ikon';
import { beriTahu } from '../../stores/kabarStore';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import AdminButton from '../atoms/AdminButton';
import { PembayaranDialog, PengirimanDialog } from './AdministrasiDialog';
import UbahStatusDialog from './UbahStatusDialog';
import StatusBadge from '../molecules/StatusBadge';
import TabSaring from '../molecules/TabSaring';
import { gayaKain } from '../molecules/AdeganLacak';
import BagianDetail, { DaftarRincian } from '../molecules/BagianDetail';
import BenangTahap from '../molecules/BenangTahap';
import Busana from '../molecules/Busana';
import RincianPakaian from '../molecules/RincianPakaian';
import DokumenPesanan from '../molecules/DokumenPesanan';
import ModalConfirm from '../molecules/ModalConfirm';
import WarnaKain from '../molecules/WarnaKain';
import { formatRupiah } from '../../constants/orderOptions';
import { formatNumber, formatTanggal, getStatusTheme, hariJakarta, keteranganPengiriman, keteranganSelesai, PENDING_ORDER, selisihHari } from '../../utils/formatters';
import { pesananService } from '../../services/pesananService';

const TAB = ['Semua', PENDING_ORDER, 'Pesanan Diterima', 'Antrean Produksi', 'Sedang Dipotong & Dijahit', 'QC & Finishing', 'Selesai', 'Dibatalkan'];
const PENDEK = { day: 'numeric', month: 'short', year: 'numeric' };
const barisMenu = { minHeight: { xs: 44, sm: 44 }, gap: '12px', px: 2, fontFamily: 'inherit', fontSize: 14, fontWeight: 500, '&&:focus-visible': { outlineOffset: '-2px' } };

const RENTANG = { semua: 'Semua tanggal', hari: 'Hari ini', pekan: '7 hari terakhir', bulan: 'Bulan ini', lalu: 'Bulan lalu', pilih: 'Pilih tanggal' };

function rentangTanggal(jenis) {
  const hariIni = hariJakarta();
  const [tahun, bulan, hari] = hariIni.split('-').map(Number);
  const iso = (y, m, d) => new Date(Date.UTC(y, m, d)).toISOString().slice(0, 10);
  return {
    semua: { dari: '', sampai: '' },
    hari: { dari: hariIni, sampai: hariIni },
    pekan: { dari: iso(tahun, bulan - 1, hari - 6), sampai: hariIni },
    bulan: { dari: iso(tahun, bulan - 1, 1), sampai: hariIni },
    lalu: { dari: iso(tahun, bulan - 2, 1), sampai: iso(tahun, bulan - 1, 0) },
  }[jenis];
}

function FilterTanggal({ filters, onFilter }) {
  const [jenis, setJenis] = useState('semua');
  const dipakai = jenis === 'pilih' || filters.dari || filters.sampai ? jenis : 'semua';
  const kelas = 'min-h-11 rounded-lg border border-slate-500 bg-white px-3 text-sm text-slate-900';
  return (
    <div className="flex flex-wrap items-center gap-2">
      <label htmlFor="rentang" className="sr-only">Tanggal masuk</label>
      <select id="rentang" value={dipakai} className={`pilih-turun ${kelas}`}
        onChange={(e) => {
          setJenis(e.target.value);
          if (e.target.value !== 'pilih') onFilter(rentangTanggal(e.target.value));
        }}>
        {Object.entries(RENTANG).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
      </select>
      {dipakai === 'pilih' && (
        <span className="flex flex-wrap items-center gap-2 text-sm">
          <input type="date" aria-label="Dari tanggal" max={filters.sampai || undefined} value={filters.dari} onChange={(e) => onFilter({ dari: e.target.value })} className={kelas} />
          sampai
          <input type="date" aria-label="Sampai tanggal" min={filters.dari || undefined} value={filters.sampai} onChange={(e) => onFilter({ sampai: e.target.value })} className={kelas} />
        </span>
      )}
    </div>
  );
}

/** Keterangan di bawah status: target selama dikerjakan, pengiriman setelah selesai. */
function keteranganBaris(order) {
  if (order.status_pemesanan === 'Dibatalkan') return order.dibatalkan_oleh === 'pelanggan' ? 'Oleh pelanggan' : 'Oleh admin';
  if (order.status_pemesanan === 'Selesai') return keteranganPengiriman(order);
  if (order.status_pemesanan === PENDING_ORDER) return order.estimasi_hari ? `Pengerjaan sekitar ${order.estimasi_hari} hari kerja` : null;
  return order.target_selesai ? `Target ${formatTanggal(order.target_selesai, PENDEK)}` : 'Target belum ditetapkan';
}

/** Baris yang berpindah meluncur ke tempat barunya, dan yang statusnya baru berganti disorot sebentar. */
function useGerakBaris(orders) {
  const isi = useRef(null);
  const lama = useRef(new Map());
  useLayoutEffect(() => {
    const diam = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const baru = new Map();
    orders.forEach(({ id, status_pemesanan: status }, i) => {
      const baris = isi.current?.rows[i];
      if (!baris) return;
      baru.set(id, { atas: baris.offsetTop, status });
      const dulu = lama.current.get(id);
      if (!dulu) return;
      const geser = dulu.atas - baris.offsetTop;
      if (geser && !diam) baris.animate({ transform: [`translateY(${geser}px)`, 'none'] }, { duration: 480, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
      if (dulu.status !== status) baris.animate({ backgroundColor: ['#fde68a', '#fef3c7', 'transparent'] }, { duration: 2200, easing: 'ease-out' });
    });
    lama.current = baru;
  }, [orders]);
  return isi;
}

function MenuTindakan({ order, pilihan }) {
  const [jangkar, setJangkar] = useState(null);
  const tutup = () => setJangkar(null);
  return (
    <>
      <AdminButton compact variant="subtle" aria-label={`Tindakan lain ${order.kode_resi}`} title="Tindakan lain" aria-haspopup="menu" aria-expanded={Boolean(jangkar)} onClick={(e) => setJangkar(e.currentTarget)}>
        <IkonLainnya />
      </AdminButton>
      <Menu className="admin-frame" open={Boolean(jangkar)} anchorEl={jangkar} onClose={tutup} marginThreshold={12}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }} transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: { sx: { width: 248, mt: '6px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)' } },
          list: { 'aria-label': `Tindakan ${order.kode_resi}`, sx: { py: 0.75 } },
        }}>
        {pilihan.filter(Boolean).map(([nama, Ikon, aksi, bahaya]) => (
          <MenuItem key={nama} onClick={() => { tutup(); aksi(); }} sx={{ ...barisMenu, ...(bahaya && { color: '#9f1239' }) }}>
            <Ikon fontSize="small" className={bahaya ? '' : 'text-slate-500'} /> {nama}
          </MenuItem>
        ))}
        {/* Tetap bisa disorot papan ketik supaya alasannya ikut terbaca. */}
        {order.alasan_tidak_dihapus && (
          <MenuItem disableRipple aria-disabled="true" className="menu-terkunci" sx={{ ...barisMenu, whiteSpace: 'normal', alignItems: 'flex-start', cursor: 'default' }}>
            <IkonHapus fontSize="small" className="mt-px text-slate-500" />
            <span><span className="block">Tidak bisa dihapus</span><span className="block text-[13px] font-normal leading-5">{order.alasan_tidak_dihapus}</span></span>
          </MenuItem>
        )}
      </Menu>
    </>
  );
}

function BarisPesanan({ order, urut, onDetail, onStatus, onBayar, onKirim, onUnduh, onHapus }) {
  const batal = order.status_pemesanan === 'Dibatalkan';
  const pending = order.status_pemesanan === PENDING_ORDER;
  const berjalan = order.status_step > 0 && order.status_step < 5;
  const telat = berjalan && order.target_selesai ? selisihHari(order.target_selesai, hariJakarta()) : 0;
  const keterangan = keteranganBaris(order);

  return (
    <tr className="pesanan-baris" style={{ '--i': Math.min(urut, 8) }}>
      <td data-sel="siapa">
        <div className="flex items-center gap-3.5">
          <span aria-hidden="true" className="pesanan-baju" data-batal={batal || undefined} style={gayaKain(order.warna_kain)}>
            <Busana jenis={jenisProduk(order.kategori_pakaian)} warna={order.warna_kain} gantungan={!jenisProduk(order.kategori_pakaian)} logo={false} viewBox="30 20 340 380" />
          </span>
          <span className="min-w-0">
            <strong className="block font-semibold text-slate-950 [overflow-wrap:anywhere]">{order.pelanggan?.name || 'Pelanggan'}</strong>
            <button type="button" onClick={onDetail} aria-label={`Lihat detail ${order.kode_resi}`} className="pesanan-resi">{order.kode_resi}</button>
            <span className="block text-xs text-slate-600">{formatTanggal(order.created_at, PENDEK)}, {order.pelanggan?.phone_number || order.pelanggan?.email}</span>
          </span>
        </div>
      </td>
      <td data-sel="pakaian">
        <span className="block font-medium text-slate-950">{order.kategori_pakaian}</span>
        <span className="block text-[13px] text-slate-600">{order.jenis_bahan}</span>
        <span className="mt-0.5 block text-[13px] text-slate-600"><WarnaKain value={order.warna_kain || ''} /></span>
      </td>
      <td data-sel="pcs"><strong className="font-mono text-base font-semibold">{formatNumber(order.total_pcs)}</strong> <span className="text-[13px] text-slate-600">pcs</span></td>
      <td data-sel="progres">
        <StatusBadge status={order.status_pemesanan} />
        {!batal && (
          <span aria-hidden="true" className="benang-kecil" data-jalan={berjalan || undefined} style={{ '--p': `${(order.status_step || 0) * 20}%` }}>
            <i /><b><IkonJarum /></b>
          </span>
        )}
        {telat > 0 ? <span className="block text-xs font-semibold text-rose-800">Lewat target {telat} hari</span>
          : keterangan && <span className="block text-xs text-slate-600">{keterangan}</span>}
      </td>
      <td data-sel="bayar">
        {batal ? <span className="text-[13px] text-slate-600">{order.tagihan?.status || 'Tanpa tagihan'}</span> : (
          <button type="button" onClick={onBayar} aria-label={`Pembayaran ${order.kode_resi}`} className="pesanan-bayar">
            <span className="block whitespace-nowrap font-semibold tabular-nums text-slate-950">{order.tagihan ? formatRupiah(order.tagihan.harga_final) : 'Isi harga'}</span>
            <span className="block text-xs text-slate-600">{order.tagihan?.status || 'Harga belum dicatat'}</span>
          </button>
        )}
      </td>
      <td data-sel="aksi">
        <div className="flex items-center justify-end gap-2">
          {order.dibatalkan_oleh !== 'pelanggan' && (
            <AdminButton compact variant={pending ? 'primary' : 'secondary'} onClick={onStatus}>
              {pending ? <><IkonCek /> Konfirmasi</> : <><IkonUbahStatus /> Ubah status</>}<span className="sr-only"> {order.kode_resi}</span>
            </AdminButton>
          )}
          <MenuTindakan order={order} pilihan={[
            ['Lihat detail', IkonLihat, onDetail],
            order.file_desain && ['Unduh desain', IkonUnduh, onUnduh],
            !batal && ['Pembayaran', IkonUang, onBayar],
            !batal && ['Pengiriman', IkonTruk, onKirim],
            !order.alasan_tidak_dihapus && ['Hapus pesanan', IkonHapus, onHapus, true],
          ]} />
        </div>
      </td>
    </tr>
  );
}

export function AdminOrderTable({ orders = [], loading, onOrderUpdated, filters, onFilter, total, perStatus }) {
  const [ubah, setUbah] = useState(null);
  const [administrasi, setAdministrasi] = useState(null);
  const [hapus, setHapus] = useState(null);
  const [detailOrder, setDetailOrder] = useState(null);
  const isiTabel = useGerakBaris(orders);
  const selesaiDetail = keteranganSelesai(detailOrder);
  const disaring = filters.status !== 'Semua' || filters.search || filters.dari || filters.sampai;

  const handleUnduh = async (order) => {
    try {
      await pesananService.unduhDesain(order, { admin: true });
    } catch {
      beriTahu('Desain gagal diunduh. Berkas mungkin sudah tidak ada di server.', true);
    }
  };

  const handleDeleteOrder = async () => {
    setHapus({ ...hapus, proses: true, gagal: null });
    try {
      await pesananService.deletePesanan(hapus.order.id);
      setHapus(null);
      onOrderUpdated?.();
    } catch (err) {
      setHapus({ ...hapus, proses: false, gagal: err.response?.data?.message || 'Pesanan gagal dihapus. Periksa koneksi, lalu coba lagi.' });
    }
  };

  return (
    <div data-ui="admin-order-table">
      <TabSaring label="Saring menurut status" aktif={filters.status} onPilih={(status) => onFilter({ status })}
        tab={TAB.map((status) => ({
          nilai: status,
          nama: status === PENDING_ORDER ? 'Perlu konfirmasi' : getStatusTheme(status).label,
          jumlah: perStatus && (status === 'Semua' ? Object.values(perStatus).reduce((a, b) => a + b, 0) : perStatus[status] || 0),
          perlu: status === PENDING_ORDER,
        }))} />

      <div className="flex flex-wrap items-center gap-3 py-4">
        <div className="relative w-full sm:w-80">
          <IkonCari className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
          <input type="search" aria-label="Cari pesanan" placeholder="Cari resi, nama, atau bahan" value={filters.search} onChange={(e) => onFilter({ search: e.target.value })}
            className="min-h-11 w-full rounded-lg border border-slate-500 bg-white pl-11 pr-3 text-sm text-slate-900 placeholder:text-slate-600" />
        </div>
        <FilterTanggal filters={filters} onFilter={onFilter} />
        {disaring && <AdminButton variant="link" onClick={() => onFilter({ status: 'Semua', search: '', dari: '', sampai: '' })}><IkonTutup /> Hapus saringan</AdminButton>}
        <p role="status" className="text-sm text-slate-600 sm:ml-auto">{total != null && <><strong className="tabular-nums text-slate-950">{formatNumber(total)}</strong> pesanan</>}</p>
      </div>

      <div className="pesanan-daftar">
        {orders.length > 0 ? (
          <table aria-label="Daftar pesanan" aria-busy={loading || undefined}>
            <thead>
              <tr>
                <th scope="col">Pemesan</th><th scope="col">Pakaian dan bahan</th><th scope="col">Jumlah</th><th scope="col">Progres</th><th scope="col">Pembayaran</th><th scope="col"><span className="sr-only">Tindakan</span></th>
              </tr>
            </thead>
            <tbody ref={isiTabel}>
              {orders.map((order, i) => (
                <BarisPesanan key={order.id} order={order} urut={i}
                  onDetail={() => setDetailOrder(order)}
                  onStatus={() => setUbah({ order, buka: true, kunci: Date.now() })}
                  onBayar={() => setAdministrasi({ order, Form: PembayaranDialog, buka: true, kunci: Date.now() })}
                  onKirim={() => setAdministrasi({ order, Form: PengirimanDialog, buka: true, kunci: Date.now() })}
                  onUnduh={() => handleUnduh(order)}
                  onHapus={() => setHapus({ order })} />
              ))}
            </tbody>
          </table>
        ) : loading ? (
          <div role="status" className="pesanan-tunggu"><span className="sr-only">Memuat pesanan...</span>{[0, 1, 2, 3].map((n) => <i key={n} style={{ '--i': n }} />)}</div>
        ) : total != null && (
          <div className="px-4 py-14 text-center">
            <p className="font-semibold text-slate-950">{disaring ? 'Tidak ada pesanan yang cocok' : 'Belum ada pesanan masuk'}</p>
            <p className="mt-1 text-sm text-slate-600">{disaring ? 'Coba status, tanggal, atau kata cari yang lain.' : 'Pesanan dari pelanggan langsung muncul di sini.'}</p>
          </div>
        )}
      </div>

      {ubah && <UbahStatusDialog key={ubah.kunci} order={ubah.order} open={ubah.buka} onClose={() => setUbah((u) => ({ ...u, buka: false }))} onSaved={onOrderUpdated} />}

      {administrasi && (
        <administrasi.Form
          key={administrasi.kunci}
          order={administrasi.order}
          open={administrasi.buka}
          onClose={() => setAdministrasi((a) => ({ ...a, buka: false }))}
          onSaved={() => {
            setAdministrasi((a) => ({ ...a, buka: false }));
            onOrderUpdated?.();
          }}
        />
      )}

      {hapus && (
        <ModalConfirm
          open
          title={`Hapus pesanan ${hapus.order.kode_resi}?`}
          message="Data pesanan dan berkas desainnya dihapus permanen dan tidak bisa dikembalikan."
          confirmText="Hapus pesanan"
          confirmVariant="danger"
          loading={Boolean(hapus.proses)}
          onConfirm={handleDeleteOrder}
          onClose={() => !hapus.proses && setHapus(null)}
        >
          {hapus.gagal && <p role="alert" className="text-sm text-rose-800">{hapus.gagal}</p>}
        </ModalConfirm>
      )}

      {/* Modal Detail Pesanan */}
      <Dialog className="admin-dialog"
        open={!!detailOrder}
        onClose={() => setDetailOrder(null)}
        aria-labelledby="detail-admin-judul"
        PaperProps={{ sx: { borderRadius: '16px', maxWidth: '720px', width: '100%' } }}
      >
        {detailOrder && (
          <DialogTitle id="detail-admin-judul" sx={{ fontWeight: 700, fontSize: '1.25rem' }}>
            <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5 tabular-nums">
              {detailOrder.kode_resi} <StatusBadge status={detailOrder.status_pemesanan} />
            </span>
          </DialogTitle>
        )}
        <DialogContent dividers sx={{ py: 0 }}>
          {detailOrder && (
            <>
              {detailOrder.dibatalkan_oleh && (
                <BagianDetail judul="Pembatalan">
                  <DaftarRincian baris={[
                    ['Oleh', detailOrder.dibatalkan_oleh === 'pelanggan' ? 'Pelanggan' : 'Admin'],
                    ['Alasan', detailOrder.alasan_batal || 'Tidak dicatat'],
                  ]} />
                </BagianDetail>
              )}
              {detailOrder.status_step > 0 && (
                <div className="pb-3 pt-10"><BenangTahap order={detailOrder} /></div>
              )}
              <BagianDetail judul="Pemesan">
                <DaftarRincian baris={[
                  ['Nama', detailOrder.pelanggan?.name],
                  ['Telepon', detailOrder.pelanggan?.phone_number],
                  ['Email', detailOrder.pelanggan?.email],
                ]} />
              </BagianDetail>
              <BagianDetail judul="Jadwal">
                <DaftarRincian baris={[
                  ['Dipesan', formatTanggal(detailOrder.created_at)],
                  selesaiDetail && [selesaiDetail.label, selesaiDetail.nilai, selesaiDetail.catatan],
                ]} />
              </BagianDetail>
              <BagianDetail judul="Pakaian"><RincianPakaian order={detailOrder} /></BagianDetail>
              {detailOrder.estimasi_harga_satuan != null && (
                <BagianDetail judul="Perkiraan dari form">
                  <DaftarRincian angka baris={[
                    ['Per pcs', formatRupiah(detailOrder.estimasi_harga_satuan)],
                    ['Total', formatRupiah(detailOrder.estimasi_total || 0)],
                  ]} />
                </BagianDetail>
              )}
              {Object.keys(detailOrder.dokumen || {}).length > 0 && (
                <BagianDetail judul="Dokumen"><DokumenPesanan order={detailOrder} admin /></BagianDetail>
              )}
            </>
          )}
        </DialogContent>
        <DialogActions sx={{ padding: '16px 24px' }}>
          {detailOrder?.pelanggan && (
            <AdminButton as={Link} to={`/admin/chat?pelanggan=${detailOrder.pelanggan.id}`}>Chat pelanggan</AdminButton>
          )}
          <AdminButton variant="secondary" onClick={() => setDetailOrder(null)}>
            Tutup
          </AdminButton>
        </DialogActions>
      </Dialog>
    </div>
  );
}

export default AdminOrderTable;
