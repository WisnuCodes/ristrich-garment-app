import { useState } from 'react';
import { Link } from 'react-router-dom';
import Button from '../atoms/Button';
import BagianDetail from '../molecules/BagianDetail';
import ModalConfirm from '../molecules/ModalConfirm';
import { pesananService } from '../../services/pesananService';

const INGIN_UBAH = 'Ingin mengubah rincian pesanan';
const LAINNYA = 'Lainnya';
const ALASAN = [
  INGIN_UBAH,
  'Jumlah atau ukuran belum pasti',
  'Desain belum siap',
  'Jadwal pengerjaan terlalu lama',
  'Menemukan harga yang lebih cocok',
  'Pesanan terkirim dua kali',
  'Sudah tidak membutuhkan',
  LAINNYA,
];

function BatalDialog({ order, onClose, onSaved }) {
  const [alasan, setAlasan] = useState('');
  const [catatan, setCatatan] = useState('');
  const [proses, setProses] = useState(false);
  const [gagal, setGagal] = useState('');

  const batalkan = async () => {
    const teks = alasan === LAINNYA ? catatan.trim() : alasan;
    if (!alasan) return setGagal('Pilih alasan pembatalan dulu.');
    if (teks.length < 5) return setGagal('Tulis alasannya minimal 5 karakter.');
    setProses(true);
    setGagal('');
    try {
      await pesananService.batalkanPesanan(order.id, teks);
      onSaved();
      onClose();
    } catch (err) {
      setGagal(err.response?.data?.message || 'Pesanan belum dibatalkan. Periksa koneksi, lalu coba lagi.');
      setProses(false);
    }
  };

  return (
    <ModalConfirm
      open
      title="Batalkan pesanan?"
      message={`${order.kode_resi} tidak akan diproses. Pembatalan tidak bisa ditarik kembali, tetapi Anda bisa memesan lagi dengan rincian yang sama.`}
      confirmText="Batalkan pesanan"
      cancelText="Tidak jadi"
      confirmVariant="danger"
      loading={proses}
      onConfirm={batalkan}
      onClose={() => !proses && onClose()}
    >
      <fieldset>
        <legend className="mb-1 text-sm font-semibold text-slate-900">Kenapa pesanan ini dibatalkan?</legend>
        {ALASAN.map((a) => (
          <div key={a}>
            <label className="-mx-2 flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 text-sm text-slate-800 hover:bg-slate-50">
              <input type="radio" name="alasan-batal" className="centang" checked={alasan === a}
                onChange={() => { setAlasan(a); setGagal(''); }} />
              {a}
            </label>
            {a === INGIN_UBAH && alasan === a && order.bisa_ubah && (
              <p className="mb-2 rounded-lg bg-amber-50 px-3 py-2.5 text-sm text-slate-800">
                Tidak perlu dibatalkan. Rincian masih bisa diganti.{' '}
                <Link to={`/pesan?ubah=${order.id}`} className="font-semibold text-slate-950 underline underline-offset-4">Ubah pesanan</Link>
              </p>
            )}
          </div>
        ))}
        {alasan === LAINNYA && (
          <textarea aria-label="Tulis alasan pembatalan" rows={3} maxLength={300} autoFocus value={catatan} placeholder="Tulis alasannya"
            onChange={(e) => { setCatatan(e.target.value); setGagal(''); }}
            className="mt-1 block w-full rounded-lg border border-slate-500 px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900" />
        )}
      </fieldset>
      {gagal && <p role="alert" className="mt-3 text-sm font-medium text-rose-800">{gagal}</p>}
    </ModalConfirm>
  );
}

/** Ubah, batalkan, atau pesan ulang dari detail pesanan pelanggan. */
export default function KelolaPesanan({ order, onSaved, onTanya }) {
  const [batal, setBatal] = useState(false);
  const diproses = !order.bisa_batal && !['Selesai', 'Dibatalkan'].includes(order.status_pemesanan);
  const keterangan = order.bisa_ubah
    ? 'Selama admin belum mengonfirmasi, rincian masih bisa diubah atau pesanan dibatalkan.'
    : order.bisa_batal ? 'Harga sudah ditetapkan admin. Untuk mengubah rincian, hubungi admin lewat chat.'
    : diproses && order.status_step === 0 ? 'Pembayaran sudah masuk, jadi perubahan dan pembatalan diurus bersama admin.'
    : diproses ? 'Pesanan sudah diproses, jadi perubahan dan pembatalan harus disetujui admin.'
    : 'Buat pesanan baru dengan pakaian, warna, dan desain yang sama. Rinciannya bisa diganti sebelum dikirim.';

  return (
    <BagianDetail judul="Kelola pesanan">
      <p className="mb-3 text-slate-600">{keterangan}</p>
      <div className="flex flex-wrap gap-2">
        {order.bisa_ubah && <Button variant="secondary" size="lg" component={Link} to={`/pesan?ubah=${order.id}`}>Ubah pesanan</Button>}
        {order.bisa_batal && <Button variant="secondary" size="lg" onClick={() => setBatal(true)}>Batalkan pesanan</Button>}
        {!order.bisa_batal && <Button variant="secondary" size="lg" component={Link} to={`/pesan?ulang=${order.id}`}>Pesan lagi</Button>}
        {diproses && (
          <Button variant="secondary" size="lg" onClick={() => onTanya(`Halo Admin, saya ingin mengajukan perubahan atau pembatalan pesanan ${order.kode_resi} karena `)}>
            Ajukan lewat chat
          </Button>
        )}
      </div>
      {batal && <BatalDialog order={order} onClose={() => setBatal(false)} onSaved={onSaved} />}
    </BagianDetail>
  );
}
