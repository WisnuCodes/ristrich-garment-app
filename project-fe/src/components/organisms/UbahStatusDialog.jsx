import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { IkonCek } from '../atoms/ikon';
import AdminButton from '../atoms/AdminButton';
import { beriTahu } from '../../stores/kabarStore';
import { formatTanggal, getStatusTheme, PENDING_ORDER } from '../../utils/formatters';
import { pesananService } from '../../services/pesananService';

const TAHAP = ['Pesanan Diterima', 'Antrean Produksi', 'Sedang Dipotong & Dijahit', 'QC & Finishing', 'Selesai'];
const isian = 'w-full rounded-lg border border-slate-500 bg-white p-2.5 text-sm text-slate-900 placeholder:text-slate-600';

/** Konfirmasi pesanan baru, atau pindah tahap produksi dengan memilih titik di benangnya. */
export default function UbahStatusDialog({ order, open, onClose, onSaved }) {
  const pending = order.status_pemesanan === PENDING_ORDER;
  const menyetujui = pending || order.status_pemesanan === 'Dibatalkan';
  const [status, setStatus] = useState(pending ? '' : order.status_pemesanan);
  const [alasanBatal, setAlasanBatal] = useState(order.alasan_batal || '');
  const [target, setTarget] = useState(order.usulan_target || order.target_selesai || '');
  const [alasanTarget, setAlasanTarget] = useState('');
  const [proses, setProses] = useState(false);

  const targetLama = menyetujui ? '' : order.target_selesai || '';
  const targetMundur = Boolean(targetLama) && target > targetLama;
  const aturTarget = status && status !== 'Dibatalkan' && status !== 'Selesai';
  const majuOtomatis = !menyetujui && order.target_maju?.[status];
  const tahap = menyetujui ? TAHAP.slice(0, 1) : TAHAP;

  const pilih = (pilihan) => {
    setStatus(pilihan);
    if (!menyetujui) setTarget(order.target_maju?.[pilihan] || targetLama);
  };

  const simpan = async () => {
    if (status === 'Dibatalkan' && alasanBatal.trim().length < 5) {
      beriTahu('Alasan pembatalan wajib diisi minimal 5 karakter jika status diubah menjadi Dibatalkan.', true);
      return;
    }
    if (aturTarget && targetMundur && alasanTarget.trim().length < 5) {
      beriTahu('Tulis alasan target mundur minimal 5 karakter. Alasan ini dibaca pelanggan.', true);
      return;
    }

    setProses(true);
    try {
      await pesananService.updateStatus(order.id, {
        status_pemesanan: status,
        versi: order.updated_at,
        alasan_batal: status === 'Dibatalkan' ? alasanBatal.trim() : null,
        ...(aturTarget && target && (target !== targetLama || majuOtomatis) && {
          target_selesai: target,
          alasan_target: targetMundur ? alasanTarget.trim() : null,
        }),
      });
      beriTahu(status === order.status_pemesanan ? `Pesanan ${order.kode_resi} diperbarui.` : `Status ${order.kode_resi} menjadi ${status}.`);
      onClose();
      onSaved?.();
    } catch (err) {
      if (err.response?.status === 409) {
        onClose();
        onSaved?.();
      }
      beriTahu(Object.values(err.response?.data?.errors || {})[0]?.[0] || err.response?.data?.message || 'Gagal memperbarui status pesanan.', true);
    } finally {
      setProses(false);
    }
  };

  const titik = (nilai, nama) => (
    <label key={nilai} className="tahap-titik" data-lewat={(tahap.includes(nilai) && tahap.indexOf(nilai) < tahap.indexOf(status)) || undefined}>
      <input type="radio" name="status" value={nilai} checked={status === nilai} onChange={() => pilih(nilai)} />
      <span>{nama}</span>
      {nilai === order.status_pemesanan && <span className="ml-auto text-xs font-normal text-slate-600">Saat ini</span>}
    </label>
  );

  return (
    <Dialog className="admin-dialog" open={open} onClose={onClose} aria-labelledby="ubah-status-judul"
      PaperProps={{ sx: { borderRadius: '16px', maxWidth: '460px', width: '100%' } }}>
      <DialogTitle id="ubah-status-judul" sx={{ fontWeight: 700, fontSize: '1.25rem', pb: 1 }}>
        {pending ? 'Konfirmasi pesanan' : 'Perbarui tahap produksi'}
        <span className="mt-1 block text-sm font-normal text-slate-600">
          <span className="font-mono">{order.kode_resi}</span>, {order.pelanggan?.name}, {order.total_pcs} pcs
        </span>
      </DialogTitle>
      <DialogContent>
        <fieldset>
          <legend className="sr-only">{pending ? 'Keputusan admin' : 'Status baru'}</legend>
          <div className="tahap-pilih" data-tunggal={menyetujui || undefined} style={{ '--langkah': Math.max(0, tahap.indexOf(status)) }}>
            {tahap.map((t) => titik(t, pending ? 'Terima pesanan' : getStatusTheme(t).label))}
          </div>
          <div className="tahap-batal">{titik('Dibatalkan', pending ? 'Tolak pesanan' : 'Batalkan pesanan')}</div>
        </fieldset>

        {aturTarget && (
          <div className="tahap-isian">
            <label htmlFor="target-selesai" className="mb-1.5 block text-sm font-semibold">Target selesai</label>
            <input id="target-selesai" type="date" value={target} onChange={(e) => setTarget(e.target.value)} className={`${isian} min-h-11`} />
            <p className="mt-1.5 text-[13px] text-slate-600">
              {menyetujui && order.usulan_target
                ? `Dihitung ${order.estimasi_hari} hari kerja Senin-Sabtu. Mundurkan jika ada libur nasional.`
                : majuOtomatis && target === majuOtomatis
                  ? `Produksi lebih cepat, target maju otomatis dari ${formatTanggal(targetLama)}.`
                  : 'Tanggal ini tampil di halaman lacak dan riwayat pelanggan.'}
            </p>
            {targetMundur && (
              <>
                <label htmlFor="alasan-target" className="mb-1.5 mt-4 block text-sm font-semibold">Alasan mundur, dibaca pelanggan</label>
                <textarea id="alasan-target" rows={2} maxLength={300} value={alasanTarget} onChange={(e) => setAlasanTarget(e.target.value)}
                  placeholder="Contoh: kain dari pemasok terlambat dua hari" className={isian} />
              </>
            )}
          </div>
        )}

        {status === 'Dibatalkan' && (
          <div className="tahap-isian">
            <label htmlFor="alasan-batal" className="mb-1.5 block text-sm font-semibold">{pending ? 'Alasan penolakan' : 'Alasan pembatalan'}, dibaca pelanggan</label>
            <textarea id="alasan-batal" rows={3} required value={alasanBatal} onChange={(e) => setAlasanBatal(e.target.value)}
              placeholder="Contoh: kain warna ini kosong di pemasok" className={isian} />
          </div>
        )}
      </DialogContent>
      <DialogActions>
        <AdminButton onClick={onClose}>Batal</AdminButton>
        <AdminButton variant={status === 'Dibatalkan' ? 'danger' : 'primary'} disabled={!status} onClick={simpan} loading={proses}>
          <IkonCek /> {pending ? (status === 'Dibatalkan' ? 'Tolak pesanan' : 'Konfirmasi') : 'Simpan perubahan'}
        </AdminButton>
      </DialogActions>
    </Dialog>
  );
}
