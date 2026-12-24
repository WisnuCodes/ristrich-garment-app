import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '../atoms/Button';
import Input from '../atoms/Input';
import Select from '../atoms/Select';
import Textarea from '../atoms/Textarea';
import Pemberitahuan from '../molecules/Pemberitahuan';
import PilihFoto from '../molecules/PilihFoto';
import RincianKlaim from '../molecules/RincianKlaim';
import { purnaJualService } from '../../services/purnaJualService';
import { bacaGalat } from '../../utils/formatters';

const MASALAH = ['Cacat jahitan', 'Jahitan lepas', 'Ukuran tidak sesuai', 'Masalah lain'];

function FormKlaim({ order, onClose, onSaved }) {
  const [isian, setIsian] = useState({ masalah: '', jumlah_pcs: '', keterangan: '', foto: [] });
  const [galat, setGalat] = useState({});
  const [proses, setProses] = useState(false);
  const ubah = (nama, nilai) => {
    setIsian((lama) => ({ ...lama, [nama]: nilai }));
    setGalat((lama) => ({ ...lama, [nama]: undefined, umum: undefined }));
  };
  const kolom = (nama) => ({ name: nama, value: isian[nama], onChange: (e) => ubah(nama, e.target.value), error: galat[nama] });
  const galatFoto = galat.foto || Object.entries(galat).find(([nama]) => nama.startsWith('foto.'))?.[1];

  const kirim = async (e) => {
    e.preventDefault();
    if (!isian.foto.length) {
      setGalat({ foto: 'Lampirkan minimal 1 foto pakaian yang bermasalah.' });
      return;
    }
    setProses(true);
    setGalat({});
    try {
      await purnaJualService.ajukanGaransi(order.id, isian);
      onSaved();
    } catch (err) {
      setGalat(bacaGalat(err));
      setProses(false);
    }
  };

  return (
    <Dialog open onClose={() => !proses && onClose()} aria-labelledby="klaim-judul" PaperProps={{ component: 'form', onSubmit: kirim, sx: { borderRadius: '16px', maxWidth: '480px', width: '100%', m: 2 } }}>
      <DialogTitle id="klaim-judul" sx={{ fontWeight: 800, fontSize: '1.125rem' }}>
        Ajukan garansi
        <span className="mt-0.5 block text-sm font-normal text-slate-600">{order.kode_resi}, {order.kategori_pakaian}</span>
      </DialogTitle>
      <DialogContent>
        <div className="space-y-4 pt-1">
          <Select label="Masalah yang ditemukan" placeholder="Pilih masalah" options={MASALAH} required {...kolom('masalah')} />
          <Input label="Jumlah pakaian bermasalah" type="number" inputMode="numeric" min="1" max={order.total_pcs} required helperText={`Dari ${order.total_pcs} pcs pesanan ini.`} {...kolom('jumlah_pcs')} />
          <Textarea label="Jelaskan masalahnya" rows={3} minLength={10} maxLength={1000} required placeholder="Contoh: jahitan ketiak kiri lepas di 3 kemeja ukuran L" {...kolom('keterangan')} />
          <PilihFoto label="Foto pakaian" foto={isian.foto} onChange={(foto) => ubah('foto', foto)} error={galatFoto} helperText="1 sampai 4 foto. Tampilkan bagian yang rusak dari dekat." />
          <Pemberitahuan>{galat.umum}</Pemberitahuan>
        </div>
      </DialogContent>
      <DialogActions sx={{ padding: '16px 24px' }}>
        <Button variant="secondary" onClick={onClose} disabled={proses}>Batal</Button>
        <Button type="submit" loading={proses}>Kirim klaim</Button>
      </DialogActions>
    </Dialog>
  );
}

export default function GaransiPesanan({ order, onSaved }) {
  const [formulir, setFormulir] = useState(false);
  if (!order.bisa_klaim && !order.garansi?.length) return null;

  return (
    <section aria-labelledby="garansi-judul" className="border-t border-slate-200 pt-4 text-sm">
      <h3 id="garansi-judul" className="font-bold text-slate-900">Garansi</h3>
      {order.garansi.length > 0 && (
        <ul className="mt-2 divide-y divide-slate-200">
          {order.garansi.map((k) => <li key={k.id} className="py-3 first:pt-0"><RincianKlaim klaim={k} /></li>)}
        </ul>
      )}
      {order.bisa_klaim && (
        <>
          <p className="mt-1 leading-6 text-slate-600">Ada jahitan cacat, jahitan lepas, atau ukuran yang tidak sesuai? Ajukan perbaikan atau penggantian di sini.</p>
          <div className="mt-2"><Button variant="outline" onClick={() => setFormulir(true)}>Ajukan garansi</Button></div>
        </>
      )}
      {formulir && <FormKlaim order={order} onClose={() => setFormulir(false)} onSaved={() => { setFormulir(false); onSaved(); }} />}
    </section>
  );
}
