import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout, { TautanAkun } from '../components/templates/AuthLayout';
import Input from '../components/atoms/Input';
import Button from '../components/atoms/Button';
import Pemberitahuan from '../components/molecules/Pemberitahuan';
import { CocokSandi, PanjangSandi } from '../components/molecules/KeteranganSandi';
import { authService } from '../services/authService';
import { useAuthStore } from '../stores/authStore';
import { bacaGalat } from '../utils/formatters';

export default function AturSandiPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get('token');
  const email = params.get('email');
  const [form, setForm] = useState({ password: '', password_confirmation: '' });
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState({});

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const simpan = async (e) => {
    e.preventDefault();
    setProses(true);
    setGalat({});
    try {
      const { message } = await authService.aturSandi({ token, email, ...form });
      await useAuthStore.getState().initAuth();
      navigate('/login', { replace: true, state: { pesan: message } });
    } catch (err) {
      setGalat(bacaGalat(err));
      setProses(false);
    }
  };

  return (
    <AuthLayout
      title="Kata sandi baru"
      gagal={galat.umum}
      label={{ judul: 'Pesanan Anda', baris: email || 'Dijahit di Cimahi', terjahit: ((form.password.length >= 8) + (!!form.password && form.password === form.password_confirmation)) / 2 }}
      bawah={<>Tautan tidak berlaku? <TautanAkun to="/lupa-sandi">Minta tautan baru</TautanAkun></>}
      subtitle={email ? `Untuk akun ${email}` : undefined}
    >
      {token && email ? (
        <form onSubmit={simpan} className="space-y-4">
          <Pemberitahuan>{galat.umum}</Pemberitahuan>
          <Input
            label="Kata sandi baru"
            name="password"
            type="password"
            autoComplete="new-password"
            helperText={<PanjangSandi sandi={form.password} />}
            minLength={8}
            value={form.password}
            onChange={ubah}
            error={galat.password}
            required
            autoFocus
          />
          <Input
            label="Ulangi kata sandi baru"
            name="password_confirmation"
            type="password"
            autoComplete="new-password"
            helperText={<CocokSandi sandi={form.password} ulangan={form.password_confirmation} />}
            value={form.password_confirmation}
            onChange={ubah}
            required
          />
          <Button type="submit" size="lg" loading={proses} className="w-full">Simpan kata sandi</Button>
        </form>
      ) : (
        <Pemberitahuan>Tautan ini tidak lengkap. Buka lagi dari email, atau minta tautan baru.</Pemberitahuan>
      )}
    </AuthLayout>
  );
}
