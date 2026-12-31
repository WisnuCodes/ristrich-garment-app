import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '../atoms/Button';
import Input from '../atoms/Input';
import Select from '../atoms/Select';
import Textarea from '../atoms/Textarea';
import BagianDetail from '../molecules/BagianDetail';
import Pemberitahuan from '../molecules/Pemberitahuan';
import PilihBukti from '../molecules/PilihBukti';
import RincianKlaim from '../molecules/RincianKlaim';
import { FORMAT_BUKTI, PANDUAN_BUKTI, PANDUAN_UKURAN } from '../../constants/garansi';
import { purnaJualService } from '../../services/purnaJualService';
import { bacaGalat } from '../../utils/formatters';

const MASALAH = ['Cacat jahitan', 'Jahitan lepas', 'Ukuran tidak sesuai', 'Masalah lain'];

function DaftarPanduan({ butir }) {
  return (
    <ul className="mt-2 list-disc space-y-0.5 pl-4 text-[13px] leading-5 text-slate-700 marker:text-slate-500">
      {butir.map((b) => <li key={b}>{b}</li>)}
    </ul>
  );
}

const LANGKAH = [
  'Kirim klaim dengan foto atau video bukti.',
  'Admin memeriksa bukti. Keputusannya masuk ke lonceng notifikasi.',
  'Kalau disetujui, pakaian diperbaiki atau diganti sesuai penjelasan admin.',
];

function AjakanKlaim({ onAjukan }) {
  return (
    <>
      <p>Berlaku untuk cacat jahitan, jahitan lepas, dan ukuran yang tidak sesuai kesepakatan.</p>
      <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 p-4 text-slate-900">
        <p className="font-bold">Foto atau video bukti wajib dilampirkan</p>
        <DaftarPanduan butir={[...PANDUAN_BUKTI, PANDUAN_UKURAN]} />
        <p className="mt-2 text-[13px] leading-5 text-slate-700">{FORMAT_BUKTI}</p>
      </div>
      <ol className="mt-3 list-decimal space-y-1 pl-5 marker:font-semibold marker:text-slate-900">
        {LANGKAH.map((l) => <li key={l}>{l}</li>)}
      </ol>
      <div className="mt-4"><Button onClick={onAjukan}>Ajukan garansi</Button></div>
    </>
  );
}

const KETERANGAN_STATUS = {
  'Menunggu diperiksa': 'Admin sedang memeriksa bukti Anda. Keputusannya masuk ke lonceng notifikasi.',
  Disetujui: 'Klaim disetujui. Ikuti penjelasan admin di atas.',
};

function FormKlaim({ order, onClose, onSaved }) {
  const [isian, setIsian] = useState({ masalah: '', jumlah_pcs: '', keterangan: '', foto: [] });
  const [galat, setGalat] = useState({});
  const [proses, setProses] = useState(false);
  const [terkirim, setTerkirim] = useState(0);
  const ubah = (nama, nilai) => {
    setIsian((lama) => ({ ...lama, [nama]: nilai }));
    setGalat((lama) => ({ ...lama, [nama]: undefined, umum: undefined }));
  };
  const kolom = (nama) => ({ name: nama, value: isian[nama], onChange: (e) => ubah(nama, e.target.value), error: galat[nama] });
  const galatFoto = galat.foto || Object.entries(galat).find(([nama]) => nama.startsWith('foto.'))?.[1];

  const kirim = async (e) => {
    e.preventDefault();
    if (!isian.foto.length) {
      setGalat({ foto: 'Foto atau video bukti wajib dilampirkan, minimal 1.' });
      return;
    }
    setProses(true);
    setTerkirim(0);
    setGalat({});
    try {
      await purnaJualService.ajukanGaransi(order.id, isian, ({ progress }) => setTerkirim(Math.round((progress || 0) * 100)));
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
          <div>
            <PilihBukti berkas={isian.foto} onChange={(foto) => ubah('foto', foto)} error={galatFoto} />
            <DaftarPanduan butir={isian.masalah === 'Ukuran tidak sesuai' ? [PANDUAN_UKURAN, ...PANDUAN_BUKTI] : PANDUAN_BUKTI} />
          </div>
          {proses && (
            <div role="progressbar" aria-label="Mengirim bukti" aria-valuemin={0} aria-valuemax={100} aria-valuenow={terkirim}>
              <p className="flex justify-between text-xs font-semibold text-slate-700 tabular-nums">{terkirim < 100 ? 'Mengirim bukti' : 'Menyimpan klaim'} <span>{terkirim}%</span></p>
              <div className="mt-1 h-1.5 overflow-hidden rounded bg-slate-200"><div className="h-full bg-amber-500 transition-[width]" style={{ width: `${terkirim}%` }} /></div>
            </div>
          )}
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
  const klaim = order.garansi || [];
  if (order.status_pemesanan === 'Dibatalkan') return null;

  return (
    <BagianDetail judul="Garansi">
      {klaim.length > 0 && (
        <ul className="mb-4 divide-y divide-slate-200 last:mb-0">
          {klaim.map((k) => (
            <li key={k.id} className="py-4 first:pt-0 last:pb-0">
              <RincianKlaim klaim={k} />
              {KETERANGAN_STATUS[k.status] && <p className="mt-3 text-slate-600">{KETERANGAN_STATUS[k.status]}</p>}
            </li>
          ))}
        </ul>
      )}
      {order.bisa_klaim && <AjakanKlaim onAjukan={() => setFormulir(true)} />}
      {!order.bisa_klaim && !klaim.length && (
        <p>Garansi bisa diajukan setelah pesanan selesai{order.metode_pengiriman === 'ambil' ? '' : ' dan dikirim'}. Siapkan foto atau video bukti, karena wajib dilampirkan.</p>
      )}
      {formulir && <FormKlaim order={order} onClose={() => setFormulir(false)} onSaved={() => { setFormulir(false); onSaved(); }} />}
    </BagianDetail>
  );
}
