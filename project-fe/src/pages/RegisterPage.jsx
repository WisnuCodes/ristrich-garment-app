import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout, { TautanAkun } from '../components/templates/AuthLayout';
import Input from '../components/atoms/Input';
import Button from '../components/atoms/Button';
import { useAuth } from '../hooks/useAuth';
import Pemberitahuan from '../components/molecules/Pemberitahuan';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '';
  const navigate = useNavigate();
  const { register, isLoading } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone_number: '',
    password: '',
    password_confirmation: '',
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError(null);
    setFieldErrors({});

    if (formData.password !== formData.password_confirmation) {
      setFieldErrors((prev) => ({
        ...prev,
        password_confirmation: ['Konfirmasi kata sandi tidak cocok.'],
      }));
      return;
    }

    try {
      await register(formData);
      if (redirect) {
        navigate(redirect);
      } else {
        navigate('/');
      }
    } catch (err) {
      if (err.response?.status === 422 && err.response?.data?.errors) {
        setFieldErrors(err.response.data.errors);
      } else if (!err.response) {
        setGeneralError('Tidak dapat terhubung ke server. Periksa koneksi atau coba beberapa saat lagi.');
      } else {
        setGeneralError(err.response.data?.message || 'Pendaftaran akun gagal. Silakan coba kembali.');
      }
    }
  };

  const { name, email, phone_number, password, password_confirmation } = formData;
  const terisi = [name.trim(), /\S@\S/.test(email), phone_number.trim(), password.length >= 8, password && password === password_confirmation].filter(Boolean).length;
  const isian = (nama) => ({ name: nama, value: formData[nama], onChange: handleChange, error: fieldErrors[nama]?.[0], required: true });

  return (
    <AuthLayout
      balik
      foto="/foto/benang.webp"
      title="Buat akun"
      subtitle="Untuk memesan seragam dan memantau pengerjaannya."
      label={{ judul: name.trim() || 'Nama Anda', baris: phone_number || email || 'Dijahit di Cimahi', terjahit: terisi / 5 }}
      bawah={<>Sudah punya akun? <TautanAkun to={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login'}>Masuk</TautanAkun></>}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <Pemberitahuan>{generalError}</Pemberitahuan>
        <Input label="Nama lengkap atau instansi" autoComplete="name" placeholder="PT Samudera" maxLength={255} autoFocus {...isian('name')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Alamat email" type="email" autoComplete="email" placeholder="nama@instansi.com" {...isian('email')} />
          <Input label="Nomor WhatsApp" type="tel" autoComplete="tel" placeholder="081234567890" maxLength={30} {...isian('phone_number')} />
          <Input label="Kata sandi" type="password" autoComplete="new-password" minLength={8} helperText="Minimal 8 karakter." {...isian('password')} />
          <Input label="Ulangi kata sandi" type="password" autoComplete="new-password" {...isian('password_confirmation')} />
        </div>
        <Button type="submit" size="lg" loading={isLoading} className="w-full">Buat akun</Button>
        <p className="text-sm leading-relaxed text-slate-600">
          Dengan mendaftar, Anda menyetujui{' '}
          <Link to="/syarat-layanan" target="_blank" className="font-semibold text-slate-900 underline underline-offset-4">Syarat layanan</Link> dan{' '}
          <Link to="/kebijakan-privasi" target="_blank" className="font-semibold text-slate-900 underline underline-offset-4">Kebijakan privasi</Link>.
        </p>
      </form>
    </AuthLayout>
  );
}
