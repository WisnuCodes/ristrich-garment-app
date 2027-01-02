import { useEffect, useRef, useState } from 'react';
import Button from '../atoms/Button';
import { formatRupiah } from '../../constants/orderOptions';
import { pesananService } from '../../services/pesananService';
import { beriTahu } from '../../stores/kabarStore';
import { formatDateIndo } from '../../utils/formatters';

/** Tombol bayar lewat Midtrans. Halaman bayarnya milik Midtrans, jadi pelanggan berpindah ke sana lalu kembali ke pesanan ini. */
export default function BayarOnline({ order, onSaved }) {
  const { bayar_online: tagihan, pembayaran = [] } = order;
  const menunggu = pembayaran.find((b) => b.status === 'menunggu');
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

  const bayar = async () => {
    setProses('bayar');
    setPesan(null);
    try {
      const { data, message } = await pesananService.bayarPesanan(order.id);
      if (data.tautan) {
        window.location.assign(data.tautan);
        return;
      }
      setPesan({ isi: message });
      await onSaved();
    } catch (err) {
      setPesan({ galat: true, isi: err.response?.data?.message || 'Halaman pembayaran belum bisa dibuka. Periksa koneksi, lalu coba lagi.' });
    }
    setProses(null);
  };

  return (
    <div className="mt-5">
      <div className="flex flex-wrap gap-2">
        <Button size="lg" className="max-sm:w-full" loading={proses === 'bayar'} disabled={proses === 'cek'} onClick={bayar}>
          {menunggu ? 'Lanjutkan pembayaran' : `Bayar ${tagihan.jenis === 'dp' ? 'DP' : 'tagihan'} ${formatRupiah(tagihan.nominal)}`}
        </Button>
        {menunggu && <Button size="lg" variant="secondary" className="max-sm:w-full" loading={proses === 'cek'} disabled={proses === 'bayar'} onClick={() => cek(true)}>Cek status</Button>}
      </div>
      <p role={pesan?.galat ? 'alert' : 'status'} className={`mt-2 ${pesan?.galat ? 'text-rose-800' : 'text-slate-600'}`}>
        {pesan?.isi ?? (menunggu
          ? `Menunggu ${formatRupiah(menunggu.nominal)}${menunggu.metode ? ` lewat ${menunggu.metode}` : ''}. Bayar sebelum ${formatDateIndo(menunggu.kedaluwarsa_at)}.`
          : 'Cara bayar dipilih di halaman Midtrans.')}
      </p>
      {tagihan.uji && <p className="mt-2 w-fit rounded-md bg-amber-50 px-3 py-1.5 font-semibold text-amber-950">Mode uji coba. Jangan membayar dengan uang asli.</p>}
    </div>
  );
}
