import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import AdminButton from '../atoms/AdminButton';
import Input from '../atoms/Input';
import Select from '../atoms/Select';
import Textarea from '../atoms/Textarea';
import PilihFoto from '../molecules/PilihFoto';
import { catalogService } from '../../services/trackingService';

const KATEGORI = ['Kemeja', 'Kaos', 'Polo Shirt', 'Jaket', 'Rompi', 'Jersey'];

/** Tambah atau ubah satu portofolio. `portofolio` tanpa id berarti yang baru. */
export default function PortofolioDialog({ portofolio, onClose, onSaved }) {
  const baru = !portofolio.id;
  const [isi, setIsi] = useState({
    judul: portofolio.judul || '',
    kategori: portofolio.kategori || KATEGORI[0],
    klien: portofolio.klien || '',
    jumlah_produksi: String(portofolio.jumlah_produksi || ''),
    teknik_identitas: portofolio.teknik_identitas || '',
    bahan_terpakai: portofolio.bahan_terpakai || '',
    deskripsi_singkat: portofolio.deskripsi_singkat || '',
  });
  const [gambar, setGambar] = useState(null);
  const [desain, setDesain] = useState(null);
  const [lepas, setLepas] = useState(false);
  const [menyimpan, setMenyimpan] = useState(false);
  const [gagal, setGagal] = useState('');
  const [salah, setSalah] = useState({});

  const isian = (key) => ({
    id: `porto-${key}`,
    value: isi[key],
    error: salah[key]?.[0],
    onChange: (e) => setIsi({ ...isi, [key]: e.target.value }),
  });

  const simpan = async (e) => {
    e.preventDefault();
    setMenyimpan(true);
    setGagal('');
    setSalah({});
    const data = new FormData();
    Object.entries(isi).forEach(([k, v]) => data.append(k, v.trim()));
    if (gambar) data.append('gambar', gambar);
    if (desain) data.append('foto_desain', desain);
    else if (lepas) data.append('lepas_desain', '1');
    if (!baru) data.append('_method', 'PUT');
    try {
      const res = await (baru ? catalogService.createPortofolio(data) : catalogService.updatePortofolio(portofolio.id, data));
      onSaved(res.data);
    } catch (err) {
      setSalah(err.response?.data?.errors || {});
      setGagal(err.response?.data?.errors ? 'Belum tersimpan. Periksa isian yang ditandai.' : err.response?.data?.message || 'Belum tersimpan. Periksa koneksi, lalu coba lagi.');
      setMenyimpan(false);
    }
  };

  return (
    <Dialog className="admin-dialog" open onClose={menyimpan ? undefined : onClose} maxWidth="md" fullWidth scroll="paper"
      aria-labelledby="porto-dialog" PaperProps={{ component: 'form', onSubmit: simpan, sx: { borderRadius: '16px' } }}>
      <DialogTitle id="porto-dialog" sx={{ fontWeight: 800, fontSize: '1.125rem' }}>{baru ? 'Tambah portofolio' : 'Ubah portofolio'}</DialogTitle>
      <DialogContent dividers>
        <div className="space-y-5">
          <PilihFoto id="porto-gambar" label="Foto hasil jadi" required={baru} sekarang={portofolio.gambar_url} berkas={gambar} onPilih={setGambar} error={salah.gambar?.[0]}
            ket={`JPG atau PNG, maksimal 5 MB.${baru ? '' : ' Kosongkan jika foto tidak diganti.'}`} />
          <Input label="Judul" placeholder="Contoh: Kemeja PDH Dinas Perhubungan" maxLength={255} required {...isian('judul')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Kategori" options={KATEGORI} {...isian('kategori')} />
            <Input label="Jumlah produksi (pcs)" type="number" min="1" step="1" inputMode="numeric" placeholder="Contoh: 250" required {...isian('jumlah_produksi')} />
            <Input label="Klien (opsional)" placeholder="Contoh: Dinas Perhubungan Cimahi" maxLength={255} {...isian('klien')} />
            <Input label="Bahan (opsional)" placeholder="Contoh: Nagata Drill Japan" maxLength={255} {...isian('bahan_terpakai')} />
          </div>
          <Input label="Pengerjaan logo" placeholder="Contoh: Bordir komputer di dada, sablon di punggung" maxLength={255} required {...isian('teknik_identitas')} />
          <Textarea label="Deskripsi" placeholder="Bahan, jahitan, dan pengerjaan yang menonjol di proyek ini" rows={3} required {...isian('deskripsi_singkat')} />
          <PilihFoto id="porto-desain" label="Gambar desain (opsional)" utuh sekarang={lepas ? null : portofolio.foto_desain_url} berkas={desain} onPilih={setDesain} error={salah.foto_desain?.[0]}
            ket="Pengunjung bisa menggeser untuk membandingkan desain dengan hasil jadinya. Pakai gambar mendatar 4:3, maksimal 5 MB.">
            {portofolio.foto_desain_url && !desain && (
              <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-2 text-sm text-slate-800">
                <input type="checkbox" checked={lepas} onChange={(e) => setLepas(e.target.checked)} className="h-4 w-4 accent-slate-900" />
                Lepas gambar desain ini
              </label>
            )}
          </PilihFoto>
        </div>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, flexWrap: 'wrap', gap: 1 }}>
        {gagal && <p role="alert" className="w-full text-sm font-medium text-rose-800 sm:mr-auto sm:w-auto">{gagal}</p>}
        <AdminButton onClick={onClose} disabled={menyimpan}>Batal</AdminButton>
        <AdminButton type="submit" variant="primary" loading={menyimpan}>Simpan portofolio</AdminButton>
      </DialogActions>
    </Dialog>
  );
}
