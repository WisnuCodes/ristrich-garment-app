import { useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout, { jedaSapa, TautanAkun } from '../components/templates/AuthLayout';
import Input from '../components/atoms/Input';
import Button from '../components/atoms/Button';
import Pemberitahuan from '../components/molecules/Pemberitahuan';
import { useAuth } from '../hooks/useAuth';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '';
  const navigate = useNavigate();
  const { state } = useLocation();
  const { login, isLoading } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState(null);
  const [nama, setNama] = useState(null);
  const sesiHabis = !nama && searchParams.get('sesi') === 'habis' && 'Sesi Anda sudah berakhir. Masuk lagi untuk melanjutkan.';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (nama) return;
    setLocalError(null);

    if (!email.trim() || !password.trim()) {
      setLocalError('Isi alamat email dan kata sandi Anda.');
      return;
    }

    try {
      const res = await login({ email: email.trim(), password });
      const user = res.data?.user;
      setNama(user?.name || 'Anda');
      await jedaSapa();

      if (redirect) {
        navigate(redirect);
      } else if (user?.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/');
      }
    } catch (err) {
      if (!err.response) {
        setLocalError('Tidak dapat terhubung ke server. Periksa koneksi atau coba beberapa saat lagi.');
        return;
      }
      setLocalError(err.response.data?.message || 'Email atau kata sandi yang Anda masukkan tidak valid.');
    }
  };

  return (
    <AuthLayout
      title="Masuk"
      subtitle="Lihat tahap jahit, tagihan, dan pengiriman pesanan Anda."
      gagal={localError}
      selesai={Boolean(nama)}
      label={nama
        ? { judul: `Halo, ${nama.split(' ')[0]}`, baris: 'Membuka akun Anda', terjahit: 1 }
        : { judul: 'Pesanan Anda', baris: email || 'Dijahit di Cimahi', terjahit: (/\S@\S/.test(email) + !!password.trim()) / 2 }}
      bawah={<>Belum punya akun? <TautanAkun to={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : '/register'}>Daftar</TautanAkun></>}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <p role="status" className="sr-only">{nama && `Halo, ${nama}. Membuka akun Anda.`}</p>
        {localError ? <Pemberitahuan>{localError}</Pemberitahuan> : sesiHabis ? <Pemberitahuan>{sesiHabis}</Pemberitahuan> : <Pemberitahuan sukses>{state?.pesan}</Pemberitahuan>}
        <Input label="Alamat email" name="email" type="email" autoComplete="email" placeholder="nama@instansi.com" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
        <Input label="Kata sandi" name="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        <p className="text-sm"><TautanAkun to="/lupa-sandi">Lupa kata sandi?</TautanAkun></p>
        <Button type="submit" size="lg" loading={isLoading} berhasil={Boolean(nama)} className="w-full">Masuk</Button>
      </form>
    </AuthLayout>
  );
}
