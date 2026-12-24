import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '../atoms/Button';
import Input from '../atoms/Input';
import Textarea from '../atoms/Textarea';
import { PilihBintang } from '../atoms/Bintang';
import Pemberitahuan from '../molecules/Pemberitahuan';
import IsiUlasan from '../molecules/IsiUlasan';
import { purnaJualService } from '../../services/purnaJualService';
import { bacaGalat } from '../../utils/formatters';

function FormUlasan({ order, onClose, onSaved }) {
  const [isian, setIsian] = useState({
    nilai: order.ulasan?.nilai ?? 0,
    isi: order.ulasan?.isi ?? '',
    nama_tampil: order.ulasan?.nama_tampil ?? order.pelanggan?.name ?? '',
  });
  const [galat, setGalat] = useState({});
  const [proses, setProses] = useState(false);
  const ubah = (nama, nilai) => {
    setIsian((lama) => ({ ...lama, [nama]: nilai }));
    setGalat((lama) => ({ ...lama, [nama]: undefined, umum: undefined }));
  };
  const kolom = (nama) => ({ name: nama, value: isian[nama], onChange: (e) => ubah(nama, e.target.value), error: galat[nama] });

  const simpan = async (e) => {
    e.preventDefault();
    if (!isian.nilai) {
      setGalat({ nilai: 'Pilih nilai 1 sampai 5 bintang.' });
      return;
    }
    setProses(true);
    setGalat({});
    try {
      await purnaJualService.simpanUlasan(order.id, isian);
      onSaved();
    } catch (err) {
      setGalat(bacaGalat(err));
      setProses(false);
    }
  };

  return (
    <Dialog open onClose={() => !proses && onClose()} aria-labelledby="ulasan-form-judul" PaperProps={{ component: 'form', onSubmit: simpan, sx: { borderRadius: '16px', maxWidth: '480px', width: '100%', m: 2 } }}>
      <DialogTitle id="ulasan-form-judul" sx={{ fontWeight: 800, fontSize: '1.125rem' }}>
        {order.ulasan ? 'Ubah ulasan' : 'Tulis ulasan'}
        <span className="mt-0.5 block text-sm font-normal text-slate-600">{order.kode_resi}, {order.kategori_pakaian}</span>
      </DialogTitle>
      <DialogContent>
        <div className="space-y-4 pt-1">
          <PilihBintang nilai={isian.nilai} onChange={(n) => ubah('nilai', n)} error={galat.nilai} />
          <Textarea label="Ulasan" rows={4} minLength={10} maxLength={1000} required placeholder="Bagaimana jahitan, bahan, ukuran, dan ketepatan waktunya?" {...kolom('isi')} />
          <Input label="Nama yang ditampilkan" minLength={2} maxLength={60} required helperText="Ulasan, nama ini, jenis pakaian, dan jumlah pcs tampil di situs." {...kolom('nama_tampil')} />
          <Pemberitahuan>{galat.umum}</Pemberitahuan>
        </div>
      </DialogContent>
      <DialogActions sx={{ padding: '16px 24px' }}>
        <Button variant="secondary" onClick={onClose} disabled={proses}>Batal</Button>
        <Button type="submit" loading={proses}>Simpan ulasan</Button>
      </DialogActions>
    </Dialog>
  );
}

export default function UlasanPesanan({ order, onSaved }) {
  const [formulir, setFormulir] = useState(false);
  if (!order.bisa_ulas && !order.ulasan) return null;

  return (
    <section aria-labelledby="ulasan-judul" className="border-t border-slate-200 pt-4 text-sm">
      <h3 id="ulasan-judul" className="font-bold text-slate-900">Ulasan Anda</h3>
      <div className="mt-1.5">
        {order.ulasan
          ? <IsiUlasan ulasan={order.ulasan} />
          : <p className="leading-6 text-slate-600">Ceritakan hasil jahitan dan pelayanan kami untuk pesanan ini.</p>}
      </div>
      {order.bisa_ulas && (
        <div className="mt-3">
          <Button variant={order.ulasan ? 'outline' : 'primary'} onClick={() => setFormulir(true)}>{order.ulasan ? 'Ubah ulasan' : 'Tulis ulasan'}</Button>
        </div>
      )}
      {formulir && <FormUlasan order={order} onClose={() => setFormulir(false)} onSaved={() => { setFormulir(false); onSaved(); }} />}
    </section>
  );
}
