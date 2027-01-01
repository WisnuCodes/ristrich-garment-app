import { useState } from 'react';
import AuthLayout, { TautanAkun } from '../components/templates/AuthLayout';
import Input from '../components/atoms/Input';
import Button from '../components/atoms/Button';
import Pemberitahuan from '../components/molecules/Pemberitahuan';
import { authService } from '../services/authService';
import { bacaGalat } from '../utils/formatters';

export default function LupaSandiPage() {
  const [email, setEmail] = useState('');
  const [proses, setProses] = useState(false);
  const [terkirim, setTerkirim] = useState(null);
  const [gagal, setGagal] = useState(null);

  const kirim = async (e) => {
    e.preventDefault();
    setProses(true);
    setGagal(null);
    try {
      setTerkirim((await authService.lupaSandi(email.trim())).message);
    } catch (err) {
      setGagal(bacaGalat(err).umum);
    } finally {
      setProses(false);
    }
  };

  return (
    <AuthLayout
      title={terkirim ? 'Cek email Anda' : 'Lupa kata sandi'}
      gagal={gagal}
      selesai={Boolean(terkirim)}
      subtitle="Kami kirim tautan ke email akun Anda untuk membuat kata sandi baru."
      label={{ judul: terkirim ? 'Tautan terkirim' : 'Pesanan Anda', baris: email || 'Dijahit di Cimahi', terjahit: terkirim ? 1 : /\S@\S/.test(email) / 2 }}
      bawah={<>Sudah ingat? <TautanAkun to="/login">Kembali masuk</TautanAkun></>}
    >
      {terkirim ? (
        <div className="space-y-4">
          <Pemberitahuan sukses>{terkirim}</Pemberitahuan>
          <p className="text-sm text-slate-600 leading-relaxed">
            Tautan berlaku 60 menit. Belum masuk? Periksa folder spam, atau{' '}
            <button type="button" onClick={() => setTerkirim(null)} className="font-semibold text-slate-900 underline underline-offset-4">
              kirim ulang
            </button>{' '}
            setelah satu menit.
          </p>
        </div>
      ) : (
        <form onSubmit={kirim} className="space-y-4">
          <Pemberitahuan>{gagal}</Pemberitahuan>
          <Input
            label="Alamat email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="nama@instansi.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />
          <Button type="submit" size="lg" loading={proses} className="w-full">Kirim tautan</Button>
        </form>
      )}
    </AuthLayout>
  );
}
