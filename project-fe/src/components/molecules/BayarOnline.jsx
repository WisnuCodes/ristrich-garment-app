import { useEffect, useId, useRef, useState } from 'react';
import Button from '../atoms/Button';
import { formatRupiah } from '../../constants/orderOptions';
import { pesananService } from '../../services/pesananService';
import { beriTahu } from '../../stores/kabarStore';
import { formatDateIndo } from '../../utils/formatters';

const NAMA = { dp: 'DP 50%', lunas: 'Lunas sekarang' };

/** Pilihan DP atau lunas dan tombol bayar lewat Midtrans. Halaman bayarnya milik Midtrans, jadi pelanggan berpindah ke sana lalu kembali ke pesanan ini. */
export default function BayarOnline({ order, onSaved }) {
  const { bayar_online: tagihan, pembayaran = [] } = order;
  const menunggu = pembayaran.find((b) => b.status === 'menunggu');
  const pilihan = Object.entries(tagihan?.pilihan || {});
  const [dipilih, setDipilih] = useState(menunggu?.jenis || 'dp');
  const idPilihan = useId();
  const [proses, setProses] = useState(null);
  const [pesan, setPesan] = useState(null);
  const sudahCek = useRef(false);

  const cek = async (diminta) => {
    setProses('cek');
    setPesan(null);
    try {
      const { data } = await pesananService.cekPembayaran(order.id);
      if (data.pesanan.tagihan?.status !== order.tagihan?.status) beriTahu(`Pembayaran ${order.kode_resi} diterima.`);
      else if (diminta) setPesan({ isi: 'Pembayaran belum masuk. Biasanya perlu beberapa menit setelah Anda membayar.' });
      await onSaved();
    } catch {
      if (diminta) setPesan({ galat: true, isi: 'Status belum bisa dicek. Coba lagi sebentar.' });
    }
    setProses(null);
  };

  // Pelanggan yang baru kembali dari halaman bayar langsung melihat hasilnya.
  useEffect(() => {
    if (!menunggu || sudahCek.current) return;
    sudahCek.current = true;
    cek(false);
  });

  if (!tagihan) return null;

  const jenis = tagihan.pilihan[dipilih] ? dipilih : pilihan[0][0];
  const nominal = tagihan.pilihan[jenis];
  const sisaNanti = (tagihan.pilihan.lunas || 0) - nominal;
  const lanjutkan = menunggu?.jenis === jenis && menunggu.nominal === nominal;

  const bayar = async () => {
    setProses('bayar');
    setPesan(null);
    try {
      const { data, message } = await pesananService.bayarPesanan(order.id, jenis);
      if (data.tautan) {
        window.location.assign(data.tautan);
        return;
      }
      setPesan({ isi: message });
      await onSaved();
    } catch (err) {
      setPesan({ galat: true, isi: Object.values(err.response?.data?.errors || {})[0]?.[0] || err.response?.data?.message || 'Halaman pembayaran belum bisa dibuka. Periksa koneksi, lalu coba lagi.' });
    }
    setProses(null);
  };

  return (
    <div className="mt-5">
      {pilihan.length > 1 && (
        <fieldset disabled={proses === 'bayar'} className="mb-4">
          <legend className="mb-2 text-[15px] font-semibold text-slate-950">Mau bayar berapa sekarang?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {pilihan.map(([nama, harga]) => (
              <label key={nama} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border border-slate-500 bg-white px-3.5 py-2.5 hover:border-slate-900 has-[:checked]:border-slate-900 has-[:checked]:ring-1 has-[:checked]:ring-inset has-[:checked]:ring-slate-900">
                <input type="radio" name={idPilihan} className="centang" checked={jenis === nama} onChange={() => { setDipilih(nama); setPesan(null); }} />
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold text-slate-950">{NAMA[nama]}</span>
                  <span className="block tabular-nums text-slate-700">{formatRupiah(harga)}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <div className="flex flex-wrap gap-2">
        <Button size="lg" className="max-sm:w-full" loading={proses === 'bayar'} disabled={proses === 'cek'} onClick={bayar}>
          {lanjutkan ? 'Lanjutkan pembayaran' : `Bayar ${formatRupiah(nominal)}`}
        </Button>
        {menunggu && <Button size="lg" variant="secondary" className="max-sm:w-full" loading={proses === 'cek'} disabled={proses === 'bayar'} onClick={() => cek(true)}>Cek status</Button>}
      </div>
      <p role={pesan?.galat ? 'alert' : 'status'} className={`mt-2 ${pesan?.galat ? 'text-rose-800' : 'text-slate-600'}`}>
        {pesan?.isi ?? (lanjutkan
          ? `Menunggu ${formatRupiah(menunggu.nominal)}${menunggu.metode ? ` lewat ${menunggu.metode}` : ''}. Bayar sebelum ${formatDateIndo(menunggu.kedaluwarsa_at)}.`
          : `${sisaNanti > 0 ? `Sisanya ${formatRupiah(sisaNanti)} dibayar nanti. ` : ''}QRIS, virtual account, atau cara lain dipilih di halaman Midtrans.`)}
      </p>
      {tagihan.uji && <p className="mt-2 w-fit rounded-md bg-amber-50 px-3 py-1.5 font-semibold text-amber-950">Mode uji coba. Jangan membayar dengan uang asli.</p>}
    </div>
  );
}
