import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import DownloadIcon from '@mui/icons-material/Download';
import EditNoteIcon from '@mui/icons-material/EditNote';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import Check from '@mui/icons-material/Check';
import SearchIcon from '@mui/icons-material/Search';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import AdminButton from '../atoms/AdminButton';
import { PembayaranDialog, PengirimanDialog } from './AdministrasiDialog';
import StatusBadge from '../molecules/StatusBadge';
import DokumenPesanan from '../molecules/DokumenPesanan';
import ModalConfirm from '../molecules/ModalConfirm';
import { formatDateIndo, formatTanggal, keteranganSelesai, PENDING_ORDER } from '../../utils/formatters';
import { pesananService } from '../../services/pesananService';

const PRODUCTION_STAGES = [
  'Antrean Produksi',
  'Sedang Dipotong & Dijahit',
  'QC & Finishing',
  'Selesai',
];
const STATUS_LIST = ['Semua', PENDING_ORDER, 'Pesanan Diterima', ...PRODUCTION_STAGES, 'Dibatalkan'];

export function AdminOrderTable({ orders = [], loading, onOrderUpdated, filters, onFilter }) {
  const { status: activeStatus, search } = filters;

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [alasanBatal, setAlasanBatal] = useState('');
  const [target, setTarget] = useState('');
  const [alasanTarget, setAlasanTarget] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const [administrasi, setAdministrasi] = useState(null);
  const [hapus, setHapus] = useState(null);

  // Modal Detail
  const [detailOrder, setDetailOrder] = useState(null);

  const pending = selectedOrder?.status_pemesanan === PENDING_ORDER;

  const menyetujui = pending || selectedOrder?.status_pemesanan === 'Dibatalkan';
  const targetLama = menyetujui ? '' : selectedOrder?.target_selesai || '';
  const targetMundur = Boolean(targetLama) && target > targetLama;
  const aturTarget = newStatus && newStatus !== 'Dibatalkan' && newStatus !== 'Selesai';
  const majuOtomatis = !menyetujui && selectedOrder?.target_maju?.[newStatus];
  const selesaiDetail = keteranganSelesai(detailOrder);

  const openStatusModal = (order) => {
    setSelectedOrder(order);
    setNewStatus(order.status_pemesanan === PENDING_ORDER ? '' : order.status_pemesanan);
    setAlasanBatal(order.alasan_batal || '');
    setTarget(order.usulan_target || order.target_selesai || '');
    setAlasanTarget('');
    setModalOpen(true);
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder) return;

    if (newStatus === 'Dibatalkan' && alasanBatal.trim().length < 5) {
      alert('Alasan pembatalan wajib diisi minimal 5 karakter jika status diubah menjadi Dibatalkan.');
      return;
    }

    if (aturTarget && targetMundur && alasanTarget.trim().length < 5) {
      alert('Tulis alasan target mundur minimal 5 karakter. Alasan ini dibaca pelanggan.');
      return;
    }

    setIsUpdating(true);
    try {
      await pesananService.updateStatus(selectedOrder.id, {
        status_pemesanan: newStatus,
        alasan_batal: newStatus === 'Dibatalkan' ? alasanBatal.trim() : null,
        ...(aturTarget && target && (target !== targetLama || majuOtomatis) && {
          target_selesai: target,
          alasan_target: targetMundur ? alasanTarget.trim() : null,
        }),
      });

      setModalOpen(false);
      setSelectedOrder(null);
      if (onOrderUpdated) onOrderUpdated();
    } catch (err) {
      alert(Object.values(err.response?.data?.errors || {})[0]?.[0] || err.response?.data?.message || 'Gagal memperbarui status pesanan.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUnduh = async (order) => {
    try {
      await pesananService.unduhDesain(order, { admin: true });
    } catch {
      alert('Desain gagal diunduh. Berkas mungkin sudah tidak ada di server.');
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
    <div className="space-y-4" data-ui="admin-order-table">
      {/* Search & Status Filters */}
      <div className="bg-white p-4 rounded-xl border border-slate-200/90 flex flex-col xl:flex-row items-center justify-between gap-4" data-ui="search-filter-card">
        <div className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
          {STATUS_LIST.map((st) => (
            <button
              key={st} aria-pressed={activeStatus === st}
              type="button"
              onClick={() => onFilter({ status: st })}
              className={`text-[13px] min-h-11 font-medium px-2.5 rounded-lg transition-colors ${
                activeStatus === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st === PENDING_ORDER ? 'Menunggu konfirmasi' : st === 'Sedang Dipotong & Dijahit' ? 'Potong & jahit' : st}
            </button>
          ))}
        </div>

        {/* Search Bar */}
        <div className="relative w-full xl:w-64 shrink-0">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 pointer-events-none" />
          <input
            type="text"
            aria-label="Cari pesanan" placeholder="Cari resi, nama, bahan..."
            value={search}
            onChange={(e) => onFilter({ search: e.target.value })}
            className="w-full pl-11 pr-3 min-h-11 bg-white border border-slate-500 rounded-lg text-sm text-slate-900 focus:bg-white"
            data-ui="search-field"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden" data-ui="orders-table-wrapper">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-2xs uppercase tracking-wider text-slate-500 font-bold">
                <th className="py-3 px-4">Resi & Tanggal</th>
                <th className="py-3 px-4">Pelanggan</th>
                <th className="py-3 px-4">Kategori & Bahan</th>
                <th className="py-3 px-4 text-center">Qty (Pcs)</th>
                <th className="py-3 px-4">Status Produksi</th>
                <th className="py-3 px-4 text-right">Tindakan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    {loading ? 'Memuat pesanan...' : 'Tidak ada pesanan yang sesuai.'}
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-extrabold text-slate-900 tracking-tight block tabular-nums">
                        {order.kode_resi}
                      </span>
                      <span className="text-2xs text-slate-400 tabular-nums">
                        {formatDateIndo(order.created_at)}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-bold text-slate-800 block">
                        {order.pelanggan?.name || 'Pelanggan'}
                      </span>
                      <span className="text-2xs text-slate-500 tabular-nums">
                        {order.pelanggan?.phone_number || order.pelanggan?.email}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800 block">
                        {order.kategori_pakaian}
                      </span>
                      <span className="text-2xs text-slate-500">
                        {order.jenis_bahan} ({order.warna_kain})
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-block bg-slate-100 font-bold px-2 py-0.5 rounded text-slate-800 tabular-nums">
                        {order.total_pcs}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <StatusBadge status={order.status_pemesanan} />
                      {order.tagihan && <span className="mt-1 block text-xs text-slate-600">{order.tagihan.status}</span>}
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {order.file_desain && (
                          <AdminButton
                            onClick={() => handleUnduh(order)}
                            compact variant="subtle"
                            title="Unduh desain" aria-label={"Unduh desain " + order.kode_resi}
                          >
                            <DownloadIcon />
                          </AdminButton>
                        )}
                        {order.status_pemesanan !== 'Dibatalkan' && (
                          <>
                            <AdminButton
                              onClick={() => setAdministrasi({ order, Form: PembayaranDialog })}
                              compact variant="subtle"
                              title="Pembayaran" aria-label={"Pembayaran " + order.kode_resi}
                            >
                              <PaymentsOutlined />
                            </AdminButton>
                            <AdminButton
                              onClick={() => setAdministrasi({ order, Form: PengirimanDialog })}
                              compact variant="subtle"
                              title="Pengiriman" aria-label={"Pengiriman " + order.kode_resi}
                            >
                              <LocalShippingOutlined />
                            </AdminButton>
                          </>
                        )}
                        <AdminButton
                          type="button"
                          onClick={() => setDetailOrder(order)}
                          compact variant="subtle"
                          title="Lihat detail" aria-label={"Lihat detail " + order.kode_resi}
                        >
                          <VisibilityOutlinedIcon />
                        </AdminButton>
                        <AdminButton
                          variant={order.status_pemesanan === PENDING_ORDER ? "primary" : "secondary"}
                          onClick={() => openStatusModal(order)}
                          compact
                        >
                          {order.status_pemesanan === PENDING_ORDER ? <><Check /> Konfirmasi</> : <><EditNoteIcon /> Ubah status</>}
                        </AdminButton>
                        {order.bisa_dihapus && (
                          <AdminButton
                            type="button"
                            onClick={() => setHapus({ order })}
                            compact variant="danger"
                            title="Hapus pesanan" aria-label={"Hapus pesanan " + order.kode_resi}
                          >
                            <DeleteOutlineOutlinedIcon />
                          </AdminButton>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Ubah Status Produksi */}
      <Dialog className="admin-dialog"
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        PaperProps={{ sx: { borderRadius: '16px', maxWidth: '440px', width: '100%' } }}
      >
        <DialogTitle sx={{ fontWeight: 800, fontSize: '1.125rem' }}>
          {pending ? 'Konfirmasi pesanan' : 'Perbarui tahap produksi'}
        </DialogTitle>
        <DialogContent>
          {selectedOrder && (
            <div className="space-y-4 pt-2" data-ui="order-modal-body">
              <div className="p-3 bg-slate-50 rounded-xl text-xs space-y-1" data-ui="spec-box">
                <p>Kode Resi: <strong className="text-slate-900 tabular-nums">{selectedOrder.kode_resi}</strong></p>
                <p>Pemesan: <strong>{selectedOrder.pelanggan?.name}</strong> (<span className="tabular-nums">{selectedOrder.total_pcs}</span> pcs)</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {pending ? 'Keputusan admin' : 'Pilih status baru'}
                </label>
                <select
                  aria-label={pending ? 'Keputusan admin' : 'Status baru'}
                  value={newStatus}
                  onChange={(e) => {
                    setNewStatus(e.target.value);
                    if (!menyetujui) setTarget(selectedOrder.target_maju?.[e.target.value] || targetLama);
                  }}
                  className="w-full rounded-lg p-2.5 text-sm font-semibold bg-slate-50 focus:outline-none focus:bg-white"
                  data-ui="status-select"
                >
                  {pending && <option value="" disabled>Pilih keputusan</option>}
                  <option value="Pesanan Diterima">{pending ? 'Terima pesanan' : 'Pesanan Diterima'}</option>
                  {!pending && selectedOrder.status_pemesanan !== 'Dibatalkan' &&
                    PRODUCTION_STAGES.map(status => <option key={status}>{status}</option>)}
                  <option value="Dibatalkan">{pending ? 'Tolak pesanan' : 'Dibatalkan'}</option>
                </select>
              </div>

              {aturTarget && (
                <div>
                  <label htmlFor="target-selesai" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Target selesai
                  </label>
                  <input
                    id="target-selesai"
                    type="date"
                    value={target}
                    onChange={(e) => setTarget(e.target.value)}
                    className="w-full min-h-11 rounded-lg p-2.5 text-sm font-semibold bg-slate-50 border border-slate-300"
                  />
                  <p className="mt-1.5 text-xs text-slate-600">
                    {menyetujui && selectedOrder.usulan_target
                      ? `Dihitung ${selectedOrder.estimasi_hari} hari kerja Senin-Sabtu. Mundurkan jika ada libur nasional.`
                      : majuOtomatis && target === majuOtomatis
                      ? `Produksi lebih cepat, target maju otomatis dari ${formatTanggal(targetLama)}.`
                      : 'Tanggal ini tampil di halaman lacak dan riwayat pelanggan.'}
                  </p>
                  {targetMundur && (
                    <>
                      <label htmlFor="alasan-target" className="block text-xs font-bold text-slate-700 mt-3 mb-1.5">
                        Alasan mundur, dibaca pelanggan
                      </label>
                      <textarea
                        id="alasan-target"
                        rows={2}
                        maxLength={300}
                        value={alasanTarget}
                        onChange={(e) => setAlasanTarget(e.target.value)}
                        placeholder="Contoh: kain dari pemasok terlambat dua hari"
                        className="w-full rounded-lg p-2.5 text-sm bg-slate-50 border border-slate-300"
                      />
                    </>
                  )}
                </div>
              )}

              {newStatus === 'Dibatalkan' && (
                <div>
                  <label className="block text-xs font-bold text-rose-700 mb-1.5">
                    {pending ? 'Alasan penolakan' : 'Alasan pembatalan'} <span className="text-rose-600">*</span>
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Contoh: Ketersediaan kain warna tertentu kosong dari pabrik supplier..."
                    value={alasanBatal}
                    onChange={(e) => setAlasanBatal(e.target.value)}
                    className="w-full rounded-lg p-2.5 text-xs text-rose-900 bg-rose-50/70 focus:outline-none"
                    data-ui="cancel-textarea"
                  />
                </div>
              )}
            </div>
          )}
        </DialogContent>
        <DialogActions sx={{ padding: '16px 24px' }}>
          <AdminButton variant="secondary" onClick={() => setModalOpen(false)}>
            Batal
          </AdminButton>
          <AdminButton variant={newStatus === 'Dibatalkan' ? 'danger' : 'primary'} disabled={!newStatus} onClick={handleUpdateStatus} loading={isUpdating}>
            <Check /> {pending ? (newStatus === 'Dibatalkan' ? 'Tolak pesanan' : 'Konfirmasi') : 'Simpan perubahan'}
          </AdminButton>
        </DialogActions>
      </Dialog>

      {administrasi && (
        <administrasi.Form
          order={administrasi.order}
          onClose={() => setAdministrasi(null)}
          onSaved={() => {
            setAdministrasi(null);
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
        PaperProps={{ sx: { borderRadius: '16px', maxWidth: '520px', width: '100%' } }}
      >
        <DialogTitle sx={{ fontWeight: 800, fontSize: '1.125rem' }}>
          Rincian Lengkap Pesanan
        </DialogTitle>
        <DialogContent>
          {detailOrder && (
            <div className="space-y-4 pt-2 text-xs">
              <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl" data-ui="resi-card">
                <div>
                  <span className="text-2xs text-slate-400 font-bold uppercase">Resi</span>
                  <p className="font-black text-sm text-slate-900 tabular-nums">{detailOrder.kode_resi}</p>
                </div>
                <StatusBadge status={detailOrder.status_pemesanan} />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 font-medium">Pemesan:</span>
                  <p className="font-bold text-slate-900">{detailOrder.pelanggan?.name}</p>
                  <p className="text-slate-500 text-2xs">{detailOrder.pelanggan?.phone_number}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Kategori:</span>
                  <p className="font-bold text-slate-900">{detailOrder.kategori_pakaian}</p>
                  <p className="text-slate-500 text-2xs">{detailOrder.jenis_bahan} - {detailOrder.warna_kain}</p>
                </div>
              </div>

              {selesaiDetail && (
                <div>
                  <span className="text-slate-600">{selesaiDetail.label}</span>
                  <p className="font-bold text-slate-900 tabular-nums">{selesaiDetail.nilai}</p>
                  {selesaiDetail.catatan && <p className="text-slate-600 break-words">{selesaiDetail.catatan}</p>}
                </div>
              )}

              <div>
                <span className="text-slate-400 font-medium block mb-1.5">Distribusi Ukuran:</span>
                <div className="grid grid-cols-5 gap-1.5 text-center">
                  {Object.entries(detailOrder.rincian_ukuran || {}).map(([s, c]) => (
                    <div key={s} className="bg-slate-100 rounded p-1.5">
                      <span className="block text-2xs font-bold text-slate-500">{s}</span>
                      <span className="block text-xs font-black text-slate-900">{c}</span>
                    </div>
                  ))}
                </div>
              </div>

              {detailOrder.detail_produksi && (
                <div>
                  <span className="text-slate-400 font-medium block mb-1.5">Detail Produksi:</span>
                  <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
                    {[detailOrder.detail_produksi.warna_utama, detailOrder.detail_produksi.warna_kombinasi]
                      .filter(Boolean)
                      .map((w, i) => (
                        <React.Fragment key={i}>
                          <dt className="text-slate-500">{i === 0 ? 'Warna utama' : 'Kombinasi'}</dt>
                          <dd className="flex items-center gap-1.5 font-semibold text-slate-900">
                            <span aria-hidden="true" className="w-3 h-3 rounded-sm border border-slate-300" style={{ backgroundColor: w.hex }} />
                            {w.name} <span className="font-normal text-slate-500 tabular-nums">{w.hex}</span>
                          </dd>
                        </React.Fragment>
                      ))}
                    <dt className="text-slate-500">Bordir</dt>
                    <dd className="font-semibold text-slate-900">{detailOrder.detail_produksi.bordir?.join(', ') || '-'}</dd>
                    <dt className="text-slate-500">Emblem</dt>
                    <dd className="font-semibold text-slate-900 tabular-nums">{detailOrder.detail_produksi.jumlah_emblem || 0} per pcs</dd>
                    <dt className="text-slate-500">Sablon</dt>
                    <dd className="font-semibold text-slate-900">
                      {detailOrder.detail_produksi.sablon
                        ? `${detailOrder.detail_produksi.sablon.jenis} (${detailOrder.detail_produksi.sablon.posisi?.join(', ') || '-'})`
                        : '-'}
                    </dd>
                    <dt className="text-slate-500">Tambahan</dt>
                    <dd className="font-semibold text-slate-900">{detailOrder.detail_produksi.tambahan?.join(', ') || '-'}</dd>
                  </dl>
                </div>
              )}

              {detailOrder.estimasi_harga_satuan != null && (
                <div className="flex items-center justify-between p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-slate-500">Perkiraan dari form</span>
                  <span className="text-right">
                    <span className="block font-black text-sm text-slate-900 tabular-nums">
                      Rp {Number(detailOrder.estimasi_total || 0).toLocaleString('id-ID')}
                    </span>
                    <span className="block text-2xs text-slate-500 tabular-nums">
                      Rp {Number(detailOrder.estimasi_harga_satuan).toLocaleString('id-ID')} / pcs
                    </span>
                  </span>
                </div>
              )}

              <DokumenPesanan order={detailOrder} admin />

              {detailOrder.catatan_pesanan && (
                <div>
                  <span className="text-slate-400 font-medium block">Catatan Pesanan:</span>
                  <p className="text-slate-700 bg-slate-50 p-2.5 rounded-lg border border-slate-200 mt-1 italic">
                    "{detailOrder.catatan_pesanan}"
                  </p>
                </div>
              )}
            </div>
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
