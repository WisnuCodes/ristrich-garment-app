import { useState } from 'react';
import './administrasi.css';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import AdminButton from '../atoms/AdminButton';
import { IkonJarum, IkonPaket, IkonTruk, jenisProduk } from '../atoms/ikon';
import RupiahBergerak from '../atoms/RupiahBergerak';
import { gayaKain } from '../molecules/AdeganLacak';
import Busana from '../molecules/Busana';
import { formatRupiah } from '../../constants/orderOptions';
import { pesananService } from '../../services/pesananService';
import { beriTahu } from '../../stores/kabarStore';
import { formatDateIndo, formatTanggal } from '../../utils/formatters';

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
    <div className="urus-langkah" data-sudah={checked || undefined} data-terkunci={disabled || undefined}>
      <label>
        <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
        <span className="min-w-0 flex-1">{label}</span>
        {nilai && <span className="whitespace-nowrap font-mono tabular-nums">{nilai}</span>}
      </label>
      {checked && <div className="urus-isian">{children}</div>}
    </div>
  );
}

/** `tunda` menahan dialog sebentar setelah tersimpan, misalnya supaya capnya sempat terlihat. */
function useFormAdmin(awal, simpan, { onSaved, pesan, tunda = 0 }) {
  const [form, setForm] = useState(awal);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [tersimpan, setTersimpan] = useState(false);
  const ubah = (data) => {
    setForm((lama) => ({ ...lama, ...data }));
    setErrors({});
  };

  return {
    form,
    ubah,
    saving,
    tersimpan,
    berubah: Object.keys(awal).some((k) => String(awal[k]) !== String(form[k])),
    galat: errors.umum,
    field: (name) => ({ value: form[name], onChange: (e) => ubah({ [name]: e.target.value }), error: errors[name] }),
    onSubmit: async (e) => {
      e.preventDefault();
      if (saving) return;
      setSaving(true);
      setErrors({});
      try {
        await simpan(Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v === '' ? null : v])));
        setTersimpan(true);
        if (tunda && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) await new Promise((lanjut) => setTimeout(lanjut, tunda));
        beriTahu(pesan);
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

function Rangka({ judul, order, open, onClose, onSubmit, saving, tersimpan, galat, bisaSimpan = true, children }) {
  const jenis = jenisProduk(order.kategori_pakaian);
  return (
    <Dialog
      className="admin-dialog"
      open={open}
      onClose={saving ? undefined : onClose}
      aria-labelledby="administrasi-judul"
      PaperProps={{ component: 'form', onSubmit, sx: { borderRadius: '16px', maxWidth: '500px', width: '100%' } }}
    >
      <DialogTitle id="administrasi-judul" sx={{ fontWeight: 800, fontSize: '1.125rem' }}>
        <span className="urus-kepala">
          <span aria-hidden="true" className="pesanan-baju" style={gayaKain(order.warna_kain)}>
            <Busana jenis={jenis} warna={order.warna_kain} gantungan={!jenis} logo={false} viewBox="30 20 340 380" />
          </span>
          <span className="min-w-0">
            {judul}
            <span className="mt-0.5 block text-sm font-normal text-slate-600 [overflow-wrap:anywhere]">
              <span className="whitespace-nowrap font-mono">{order.kode_resi}</span>, {order.pelanggan?.name}, {order.total_pcs} pcs
            </span>
          </span>
        </span>
      </DialogTitle>
      <DialogContent>
        <div className="space-y-4 pt-1">
          {children}
          {galat && <p role="alert" className="text-sm font-semibold text-rose-800">{galat}</p>}
        </div>
      </DialogContent>
      <DialogActions sx={{ padding: '16px 24px' }}>
        <AdminButton onClick={onClose} disabled={saving}>{bisaSimpan ? 'Batal' : 'Tutup'}</AdminButton>
        {bisaSimpan && <AdminButton type="submit" variant="primary" loading={saving && !tersimpan} berhasil={tersimpan}>Simpan</AdminButton>}
      </DialogActions>
    </Dialog>
  );
}

const STATUS_ONLINE = { menunggu: 'Menunggu', berhasil: 'Berhasil', gagal: 'Tidak dibayar', dikembalikan: 'Dikembalikan' };

function RiwayatOnline({ pembayaran }) {
  return (
    <section aria-labelledby="bayar-online">
      <h3 id="bayar-online" className="text-sm font-bold text-slate-900">Pembayaran online</h3>
      <ul className="mt-2 divide-y divide-slate-200 border-y border-slate-200 text-sm text-slate-700">
        {pembayaran.map((b) => (
          <li key={b.id} className="py-2.5">
            <p className="flex flex-wrap justify-between gap-x-4 font-semibold text-slate-950">
              <span>{b.jenis === 'dp' ? 'DP' : 'Pelunasan'} <span className="font-mono">{formatRupiah(b.nominal)}</span></span>
              <span>{STATUS_ONLINE[b.status]}</span>
            </p>
            <p>{[b.metode, b.dibayar_at && formatDateIndo(b.dibayar_at)].filter(Boolean).join(', ') || 'Belum memilih cara bayar'}</p>
            <p className="break-all font-mono text-[13px] text-slate-600">{b.order_id}</p>
            {b.catatan && <p className="mt-1 font-semibold text-rose-800">{b.catatan} Cocokkan dengan dashboard Midtrans.</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PembayaranDialog({ order, open, onClose, onSaved }) {
  const sudahLunas = Boolean(order.tagihan?.lunas_tanggal);
  const [adaDp, setAdaDp] = useState(Boolean(order.tagihan?.dp_tanggal));
  const [lunas, setLunas] = useState(sudahLunas);
  const { form, ubah, field, berubah, ...rangka } = useFormAdmin(
    {
      harga_final: order.tagihan?.harga_final ?? order.estimasi_total ?? '',
      dp_tanggal: order.tagihan?.dp_tanggal || '',
      lunas_tanggal: order.tagihan?.lunas_tanggal || '',
    },
    (data) => pesananService.updatePembayaran(order.id, data),
    { onSaved, pesan: `Pembayaran ${order.kode_resi} tersimpan.`, tunda: lunas && !sudahLunas ? 1000 : 0 }
  );
  const { tersimpan } = rangka;
  const harga = Number(form.harga_final) || 0;
  const dp = order.tagihan?.dp_tanggal ? order.tagihan.dp_nominal : Math.ceil(harga / 2);
  const masuk = lunas ? harga : adaDp ? Math.min(dp, harga) : 0;
  const adaCap = lunas && (tersimpan || sudahLunas);

  return (
    <Rangka judul="Pembayaran" order={order} open={open} onClose={onClose} {...rangka}>
      <div className="bayar-lembar">
        <span className="text-sm text-slate-600">{(berubah || !order.tagihan) && !tersimpan ? 'Sisa setelah disimpan' : 'Sisa tagihan'}</span>
        <strong className="bayar-sisa"><RupiahBergerak nilai={harga - masuk} /></strong>
        <span aria-hidden="true" className="benang-kecil" data-jalan style={{ '--p': `${harga ? (masuk / harga) * 100 : 0}%` }}><i /><b><IkonJarum /></b></span>
        <span className="flex flex-wrap justify-between gap-x-4 text-[13px] text-slate-600">
          <span>Masuk <span className="font-mono text-slate-950">{formatRupiah(masuk)}</span></span>
          <span>dari <span className="font-mono text-slate-950">{formatRupiah(harga)}</span></span>
        </span>
        {adaCap && <span className="bayar-cap" data-baru={tersimpan || undefined}>Lunas</span>}
      </div>
      <Field
        label="Harga final (Rp)"
        type="number"
        min="1"
        inputMode="numeric"
        required
        hint={!order.tagihan && order.estimasi_total
          ? 'Terisi dari perkiraan form. Periksa dulu, angka ini jadi tagihan pelanggan.'
          : 'Angka ini jadi tagihan pelanggan.'}
        {...field('harga_final')}
      />
      <div role="group" aria-labelledby="uang-masuk" className="space-y-1">
        <p id="uang-masuk" className="text-sm text-slate-700">Centang kalau uangnya sudah masuk.</p>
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
      </div>
      {order.pembayaran?.length > 0 && <RiwayatOnline pembayaran={order.pembayaran} />}
    </Rangka>
  );
}

/** Letak paket sekarang, dari workshop sampai ke tangan pelanggan. */
function JalurKirim({ kirim, diterima, langkah, form }) {
  const Paket = kirim && !diterima ? IkonTruk : IkonPaket;
  const tanggal = (t) => t && formatTanggal(t, { day: 'numeric', month: 'short' });
  const henti = kirim
    ? [['Workshop'], ['Kurir', tanggal(form.dikirim_tanggal)], ['Pelanggan', tanggal(form.diterima_tanggal)]]
    : [['Workshop'], ['Pelanggan', tanggal(form.diterima_tanggal)]];
  return (
    <div aria-hidden="true" className="kirim-jalur" style={{ '--n': henti.length, '--p': `${(langkah / (henti.length - 1)) * 100}%` }}>
      <span className="kirim-rel"><i /><b><Paket /></b></span>
      {henti.map(([nama, hari], i) => (
        <span key={nama} className="kirim-henti" data-sudah={i <= langkah || undefined}><strong>{nama}</strong>{hari || ' '}</span>
      ))}
    </div>
  );
}

export function PengirimanDialog({ order, open, onClose, onSaved }) {
  const { form, ubah, field, ...rangka } = useFormAdmin(
    {
      ekspedisi: order.ekspedisi || '',
      nomor_resi_ekspedisi: order.nomor_resi_ekspedisi || '',
      dikirim_tanggal: order.dikirim_tanggal || '',
      diterima_tanggal: order.diterima_tanggal || '',
    },
    (data) => pesananService.updatePengiriman(order.id, data),
    { onSaved, pesan: `Pengiriman ${order.kode_resi} tersimpan.` }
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
    <Rangka judul="Pengiriman" order={order} open={open} onClose={onClose} bisaSimpan={siap} {...rangka}>
      <JalurKirim kirim={kirim} diterima={diterima} langkah={!siap ? 0 : diterima ? (kirim ? 2 : 1) : kirim && dikirim ? 1 : 0} form={form} />
      {kirim ? (
        <address className="kirim-alamat not-italic">
          <strong className="block font-semibold text-slate-950">{order.nama_penerima}</strong>
          <span className="font-mono">{order.telepon_penerima}</span>
          <span className="block whitespace-pre-line">{order.alamat_pengiriman}</span>
        </address>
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

      {siap && (
        <div className="space-y-1">
          {kirim && (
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
        </div>
      )}
    </Rangka>
  );
}
