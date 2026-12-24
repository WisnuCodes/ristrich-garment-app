import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import AdminButton from '../atoms/AdminButton';
import { formatRupiah } from '../../constants/orderOptions';
import { pesananService } from '../../services/pesananService';

const inputClass = 'mt-1.5 w-full min-h-11 rounded-lg px-3 text-sm text-slate-900 bg-white border border-slate-500';

function Field({ label, hint, ...props }) {
  return (
    <label className="block text-sm font-semibold text-slate-800">
      {label}
      <input className={inputClass} {...props} />
      {hint && <span className="mt-1 block text-xs font-normal text-slate-600">{hint}</span>}
    </label>
  );
}

export default function AdministrasiDialog({ order, onClose, onSaved }) {
  const [form, setForm] = useState({
    harga_final: order.tagihan?.harga_final ?? order.estimasi_total ?? '',
    dp_tanggal: order.tagihan?.dp_tanggal || '',
    lunas_tanggal: order.tagihan?.lunas_tanggal || '',
    ekspedisi: order.ekspedisi || '',
    nomor_resi_ekspedisi: order.nomor_resi_ekspedisi || '',
    dikirim_tanggal: order.dikirim_tanggal || '',
    diterima_tanggal: order.diterima_tanggal || '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const field = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });
  const harga = Number(form.harga_final) || 0;
  const dp = order.tagihan?.dp_tanggal ? order.tagihan.dp_nominal : Math.ceil(harga / 2);

  const simpan = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      await pesananService.updateAdministrasi(
        order.id,
        Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v === '' ? null : v]))
      );
      onSaved();
    } catch (err) {
      const res = err.response?.data;
      setError(Object.values(res?.errors || {})[0]?.[0] || res?.message || 'Gagal menyimpan. Coba lagi.');
      setSaving(false);
    }
  };

  return (
    <Dialog className="admin-dialog" open onClose={onClose} PaperProps={{ sx: { borderRadius: '16px', maxWidth: '520px', width: '100%' } }}>
      <form onSubmit={simpan}>
        <DialogTitle sx={{ fontWeight: 800, fontSize: '1.125rem' }}>Tagihan dan pengiriman {order.kode_resi}</DialogTitle>
        <DialogContent>
          <div className="space-y-6 pt-2">
            <fieldset className="space-y-4">
              <legend className="font-bold text-slate-900">Tagihan</legend>
              <Field
                label="Harga final (Rp)"
                type="number"
                min="1"
                inputMode="numeric"
                hint={
                  !order.tagihan && order.estimasi_total
                    ? 'Terisi dari perkiraan form. Periksa dulu, angka ini jadi tagihan pelanggan.'
                    : 'Angka ini tampil sebagai tagihan pelanggan.'
                }
                {...field('harga_final')}
              />
              {harga > 0 && (
                <p className="text-sm text-slate-700 tabular-nums">
                  DP {formatRupiah(dp)}, pelunasan {formatRupiah(harga - dp)}
                </p>
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="DP diterima tanggal" type="date" {...field('dp_tanggal')} />
                <Field label="Lunas tanggal" type="date" {...field('lunas_tanggal')} />
              </div>
              <p className="text-xs text-slate-600">Kosongkan tanggal kalau pembayaran belum masuk.</p>
            </fieldset>

            <section aria-labelledby="kirim-admin" className="space-y-4">
              <h3 id="kirim-admin" className="font-bold text-slate-900">Pengiriman</h3>
              {order.metode_pengiriman === 'kirim' ? (
                <>
                  <p className="text-sm text-slate-700 break-words whitespace-pre-line">
                    <strong>{order.nama_penerima}</strong>, {order.telepon_penerima}
                    <br />
                    {order.alamat_pengiriman}
                  </p>
                  {order.status_pemesanan === 'Selesai' ? (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Ekspedisi" maxLength={50} placeholder="JNE, J&T, atau kurir workshop" {...field('ekspedisi')} />
                      <Field label="Tanggal kirim" type="date" {...field('dikirim_tanggal')} />
                      <Field label="Nomor resi ekspedisi" maxLength={60} {...field('nomor_resi_ekspedisi')} />
                      <Field label="Diterima pelanggan tanggal" type="date" {...field('diterima_tanggal')} />
                    </div>
                  ) : (
                    <p className="text-sm text-slate-600">Ekspedisi bisa diisi setelah status pesanan Selesai.</p>
                  )}
                </>
              ) : (
                <>
                  <p className="text-sm text-slate-700">
                    {order.metode_pengiriman === 'ambil' ? 'Pelanggan mengambil di workshop.' : 'Pesanan lama, cara pengiriman belum dicatat.'}
                  </p>
                  {order.metode_pengiriman === 'ambil' && order.status_pemesanan === 'Selesai' && (
                    <Field label="Diambil pelanggan tanggal" type="date" {...field('diterima_tanggal')} />
                  )}
                </>
              )}
            </section>
            {error && <p role="alert" className="text-sm font-semibold text-rose-800">{error}</p>}
          </div>
        </DialogContent>
        <DialogActions sx={{ padding: '16px 24px' }}>
          <AdminButton onClick={onClose}>Batal</AdminButton>
          <AdminButton type="submit" variant="primary" loading={saving}>Simpan</AdminButton>
        </DialogActions>
      </form>
    </Dialog>
  );
}
