import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import AdminButton from '../atoms/AdminButton';
import { formatRupiah } from '../../constants/orderOptions';
import { pesananService } from '../../services/pesananService';

const EKSPEDISI = ['JNE', 'J&T Express', 'SiCepat', 'AnterAja', 'Ninja Xpress', 'Lion Parcel', 'TIKI', 'POS Indonesia', 'Kurir workshop', 'Ekspedisi lain'];

const hariIni = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
const inputClass = 'mt-1.5 w-full min-h-11 rounded-lg px-3 text-sm text-slate-900 bg-white border border-slate-500';

function Field({ label, hint, error, as: Element = 'input', ...props }) {
  return (
    <label className="block text-sm font-semibold text-slate-800">
      {label}
      <Element className={inputClass} aria-invalid={error ? true : undefined} {...props} />
      {error
        ? <span role="alert" className="mt-1 block text-sm text-rose-800">{error}</span>
        : hint && <span className="mt-1 block text-xs font-normal text-slate-600">{hint}</span>}
    </label>
  );
}

/** Centang berarti sudah terjadi, dan tanggalnya langsung terisi hari ini. */
function Langkah({ label, nilai, checked, disabled, onChange, children }) {
  return (
    <div className={`rounded-lg border p-4 ${checked ? 'border-slate-500 bg-slate-50' : 'border-slate-300'}`}>
      <label className={`flex min-h-6 items-center gap-3 text-sm font-semibold ${disabled ? 'cursor-not-allowed text-slate-600' : 'cursor-pointer text-slate-900'}`}>
        <input
          type="checkbox"
          className="h-5 w-5 shrink-0 accent-slate-900"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
        />
        <span className="flex-1">{label}</span>
        {nilai && <span className="tabular-nums">{nilai}</span>}
      </label>
      {checked && <div className="mt-4">{children}</div>}
    </div>
  );
}

function useFormAdmin(awal, simpan, onSaved) {
  const [form, setForm] = useState(awal);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const ubah = (data) => {
    setForm((lama) => ({ ...lama, ...data }));
    setErrors({});
  };

  return {
    form,
    ubah,
    saving,
    galat: errors.umum,
    field: (name) => ({ value: form[name], onChange: (e) => ubah({ [name]: e.target.value }), error: errors[name] }),
    onSubmit: async (e) => {
      e.preventDefault();
      setSaving(true);
      setErrors({});
      try {
        await simpan(Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v === '' ? null : v])));
        onSaved();
      } catch (err) {
        const res = err.response?.data;
        const perField = Object.fromEntries(Object.entries(res?.errors || {}).map(([k, v]) => [k, v[0]]));
        setErrors(Object.keys(perField).length ? perField : { umum: res?.message || 'Gagal menyimpan. Coba lagi.' });
        setSaving(false);
      }
    },
  };
}

function Rangka({ judul, order, onClose, onSubmit, saving, galat, bisaSimpan = true, children }) {
  return (
    <Dialog
      className="admin-dialog"
      open
      onClose={onClose}
      aria-labelledby="administrasi-judul"
      PaperProps={{ component: 'form', onSubmit, sx: { borderRadius: '16px', maxWidth: '480px', width: '100%' } }}
    >
      <DialogTitle id="administrasi-judul" sx={{ fontWeight: 800, fontSize: '1.125rem' }}>
        {judul}
        <span className="mt-0.5 block text-sm font-normal text-slate-600">
          {order.kode_resi}, {order.pelanggan?.name}
        </span>
      </DialogTitle>
      <DialogContent>
        <div className="space-y-4 pt-1">
          {children}
          {galat && <p role="alert" className="text-sm font-semibold text-rose-800">{galat}</p>}
        </div>
      </DialogContent>
      <DialogActions sx={{ padding: '16px 24px' }}>
        <AdminButton onClick={onClose}>{bisaSimpan ? 'Batal' : 'Tutup'}</AdminButton>
        {bisaSimpan && <AdminButton type="submit" variant="primary" loading={saving}>Simpan</AdminButton>}
      </DialogActions>
    </Dialog>
  );
}

export function PembayaranDialog({ order, onClose, onSaved }) {
  const { form, ubah, field, ...rangka } = useFormAdmin(
    {
      harga_final: order.tagihan?.harga_final ?? order.estimasi_total ?? '',
      dp_tanggal: order.tagihan?.dp_tanggal || '',
      lunas_tanggal: order.tagihan?.lunas_tanggal || '',
    },
    (data) => pesananService.updatePembayaran(order.id, data),
    onSaved
  );
  const [adaDp, setAdaDp] = useState(Boolean(form.dp_tanggal));
  const [lunas, setLunas] = useState(Boolean(form.lunas_tanggal));
  const harga = Number(form.harga_final) || 0;
  const dp = order.tagihan?.dp_tanggal ? order.tagihan.dp_nominal : Math.ceil(harga / 2);

  return (
    <Rangka judul="Pembayaran" order={order} onClose={onClose} {...rangka}>
      <Field
        label="Harga final (Rp)"
        type="number"
        min="1"
        inputMode="numeric"
        required
        hint={!order.tagihan && order.estimasi_total
          ? 'Terisi dari perkiraan form. Periksa dulu, angka ini jadi tagihan pelanggan.'
          : harga > 0 ? `Tagihan pelanggan: ${formatRupiah(harga)}` : 'Angka ini jadi tagihan pelanggan.'}
        {...field('harga_final')}
      />
      <p className="text-sm text-slate-700">Centang kalau uangnya sudah masuk.</p>
      <Langkah
        label="DP 50% diterima"
        nilai={harga > 0 && formatRupiah(dp)}
        checked={adaDp}
        onChange={(ya) => {
          setAdaDp(ya);
          ubah({ dp_tanggal: ya ? hariIni() : '' });
        }}
      >
        <Field label="Tanggal DP masuk" type="date" max={hariIni()} required {...field('dp_tanggal')} />
      </Langkah>
      <Langkah
        label={adaDp ? 'Pelunasan diterima' : 'Dibayar lunas tanpa DP'}
        nilai={harga > 0 && formatRupiah(adaDp ? harga - dp : harga)}
        checked={lunas}
        onChange={(ya) => {
          setLunas(ya);
          ubah({ lunas_tanggal: ya ? hariIni() : '' });
        }}
      >
        <Field label="Tanggal pelunasan masuk" type="date" min={form.dp_tanggal || undefined} max={hariIni()} required {...field('lunas_tanggal')} />
      </Langkah>
    </Rangka>
  );
}

export function PengirimanDialog({ order, onClose, onSaved }) {
  const { form, ubah, field, ...rangka } = useFormAdmin(
    {
      ekspedisi: order.ekspedisi || '',
      nomor_resi_ekspedisi: order.nomor_resi_ekspedisi || '',
      dikirim_tanggal: order.dikirim_tanggal || '',
      diterima_tanggal: order.diterima_tanggal || '',
    },
    (data) => pesananService.updatePengiriman(order.id, data),
    onSaved
  );
  const [dikirim, setDikirim] = useState(Boolean(order.dikirim_tanggal));
  const [diterima, setDiterima] = useState(Boolean(order.diterima_tanggal));
  const kirim = order.metode_pengiriman === 'kirim';
  const siap = order.status_pemesanan === 'Selesai';
  const pilihan = !form.ekspedisi || EKSPEDISI.includes(form.ekspedisi) ? EKSPEDISI : [form.ekspedisi, ...EKSPEDISI];

  const ubahDikirim = (ya) => {
    setDikirim(ya);
    if (!ya) setDiterima(false);
    ubah(ya
      ? { dikirim_tanggal: hariIni() }
      : { ekspedisi: '', nomor_resi_ekspedisi: '', dikirim_tanggal: '', diterima_tanggal: '' });
  };
  const ubahDiterima = (ya) => {
    setDiterima(ya);
    ubah({ diterima_tanggal: ya ? hariIni() : '' });
  };

  return (
    <Rangka judul="Pengiriman" order={order} onClose={onClose} bisaSimpan={siap} {...rangka}>
      {kirim ? (
        <div className="text-sm text-slate-700">
          <p className="font-semibold text-slate-900">{order.nama_penerima}, {order.telepon_penerima}</p>
          <p className="mt-0.5 break-words whitespace-pre-line">{order.alamat_pengiriman}</p>
        </div>
      ) : (
        <p className="text-sm text-slate-700">
          {order.metode_pengiriman === 'ambil' ? 'Pelanggan mengambil di workshop.' : 'Pesanan lama, cara pengiriman belum dicatat.'}
        </p>
      )}

      {!siap && (
        <p className="rounded-lg bg-amber-50 p-4 text-sm text-slate-900">
          <strong className="block">Belum bisa diisi</strong>
          Tahap sekarang: {order.status_pemesanan}. Ubah status menjadi Selesai dulu, lalu isi pengirimannya di sini.
        </p>
      )}

      {siap && kirim && (
        <Langkah label="Paket sudah diserahkan ke kurir" checked={dikirim} onChange={ubahDikirim}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Ekspedisi" as="select" required {...field('ekspedisi')}>
              <option value="" disabled>Pilih ekspedisi</option>
              {pilihan.map((nama) => <option key={nama}>{nama}</option>)}
            </Field>
            <Field label="Tanggal kirim" type="date" max={hariIni()} required {...field('dikirim_tanggal')} />
            <div className="sm:col-span-2">
              <Field label="Nomor resi ekspedisi" maxLength={60} autoComplete="off" hint="Salin dari struk ekspedisi. Kosongkan kalau tidak ada." {...field('nomor_resi_ekspedisi')} />
            </div>
          </div>
        </Langkah>
      )}
      {siap && (
        <Langkah
          label={kirim ? 'Paket sudah diterima pelanggan' : 'Pesanan sudah diambil pelanggan'}
          checked={diterima}
          disabled={kirim && !dikirim}
          onChange={ubahDiterima}
        >
          <Field
            label={kirim ? 'Tanggal diterima' : 'Tanggal diambil'}
            type="date"
            min={form.dikirim_tanggal || undefined}
            max={hariIni()}
            required
            {...field('diterima_tanggal')}
          />
        </Langkah>
      )}
    </Rangka>
  );
}
