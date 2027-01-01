import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import AdminButton from '../atoms/AdminButton';
import Input from '../atoms/Input';
import { pesananService } from '../../services/pesananService';
import { bacaGalat } from '../../utils/formatters';

/** Tambah atau ubah satu akun pelanggan. `pelanggan` tanpa id berarti akun baru. */
export default function PelangganDialog({ pelanggan, onClose, onSaved }) {
  const baru = !pelanggan.id;
  const [isi, setIsi] = useState({ name: pelanggan.name || '', email: pelanggan.email || '', phone_number: pelanggan.phone_number || '', password: '' });
  const [galat, setGalat] = useState({});
  const [menyimpan, setMenyimpan] = useState(false);

  const isian = (key) => ({ id: `pelanggan-${key}`, value: isi[key], error: galat[key], onChange: (e) => setIsi({ ...isi, [key]: e.target.value }) });

  const simpan = async (e) => {
    e.preventDefault();
    setMenyimpan(true);
    setGalat({});
    const { password, ...data } = isi;
    if (password) data.password = password;
    try {
      onSaved(await (baru ? pesananService.createPelanggan(data) : pesananService.updatePelanggan(pelanggan.id, data)));
    } catch (err) {
      setGalat(bacaGalat(err));
      setMenyimpan(false);
    }
  };

  return (
    <Dialog className="admin-dialog" open onClose={menyimpan ? undefined : onClose} maxWidth="sm" fullWidth
      aria-labelledby="pelanggan-judul" PaperProps={{ component: 'form', onSubmit: simpan, sx: { borderRadius: '16px' } }}>
      <DialogTitle id="pelanggan-judul" sx={{ fontWeight: 800, fontSize: '1.125rem' }}>{baru ? 'Tambah pelanggan' : 'Ubah data pelanggan'}</DialogTitle>
      <DialogContent dividers>
        <div className="space-y-4">
          <Input label="Nama lengkap atau instansi" placeholder="Contoh: PT Angkasa Pura" maxLength={255} autoComplete="off" required {...isian('name')} />
          <Input label="Email" type="email" placeholder="Contoh: pengadaan@angkasapura.co.id" maxLength={255} autoComplete="off" helperText="Dipakai pelanggan untuk masuk." required {...isian('email')} />
          <Input label="Nomor WhatsApp" type="tel" placeholder="Contoh: 081234567890" maxLength={20} autoComplete="off" required {...isian('phone_number')} />
          <Input label={baru ? 'Kata sandi awal (opsional)' : 'Kata sandi baru (opsional)'} type="password" minLength={8} autoComplete="new-password"
            helperText={baru ? 'Minimal 8 karakter. Kosongkan agar pelanggan membuat sandinya sendiri lewat tautan di email.' : 'Minimal 8 karakter. Kosongkan jika sandinya tidak diganti.'} {...isian('password')} />
        </div>
      </DialogContent>
      <DialogActions>
        {galat.umum && <p role="alert" className="w-full text-sm font-semibold text-rose-800">{galat.umum}</p>}
        <AdminButton disabled={menyimpan} onClick={onClose}>Batal</AdminButton>
        <AdminButton type="submit" variant="primary" loading={menyimpan}>{baru ? 'Tambah pelanggan' : 'Simpan perubahan'}</AdminButton>
      </DialogActions>
    </Dialog>
  );
}
