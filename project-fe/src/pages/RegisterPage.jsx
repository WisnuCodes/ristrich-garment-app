import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout, { jedaSapa, TautanAkun } from '../components/templates/AuthLayout';
import Input from '../components/atoms/Input';
import Button from '../components/atoms/Button';
import { useAuth } from '../hooks/useAuth';
import Pemberitahuan from '../components/molecules/Pemberitahuan';
import { CocokSandi, PanjangSandi } from '../components/molecules/KeteranganSandi';

const BAJU = { jenis: 'polo', warna: 'Putih Tulang' };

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
  const [selesai, setSelesai] = useState(false);
  const [ditolak, setDitolak] = useState(0);
  const form = useRef(null);

  // Setelah ditolak, langsung ke kolom pertama yang perlu dibetulkan.
  useEffect(() => {
    if (ditolak) form.current.querySelector('[aria-invalid]')?.focus();
  }, [ditolak]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (selesai) return;
    setGeneralError(null);
    setFieldErrors({});

    if (formData.password !== formData.password_confirmation) {
      setFieldErrors((prev) => ({
        ...prev,
        password_confirmation: ['Konfirmasi kata sandi tidak cocok.'],
      }));
      setDitolak((n) => n + 1);
      return;
    }

    try {
      await register(formData);
      setSelesai(true);
      await jedaSapa();
      if (redirect) {
        navigate(redirect);
      } else {
        navigate('/');
      }
    } catch (err) {
      if (err.response?.status === 422 && err.response?.data?.errors) {
        setFieldErrors(err.response.data.errors);
        setDitolak((n) => n + 1);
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
      baju={BAJU}
      selesai={selesai}
      title="Buat akun"
      subtitle="Untuk memesan seragam dan memantau pengerjaannya."
      gagal={generalError}
      label={{ judul: name.trim() || 'Nama Anda', baris: selesai ? 'Akun Anda jadi. Membuka situs.' : phone_number || email || 'Dijahit di Cimahi', terjahit: selesai ? 1 : terisi / 5 }}
      bawah={<>Sudah punya akun? <TautanAkun to={redirect ? `/login?redirect=${encodeURIComponent(redirect)}` : '/login'}>Masuk</TautanAkun></>}
    >
      <form ref={form} onSubmit={handleSubmit} className="space-y-4">
        <p role="status" className="sr-only">{selesai && 'Akun Anda jadi. Membuka situs.'}</p>
        <Pemberitahuan>{generalError}</Pemberitahuan>
        <Input label="Nama lengkap atau instansi" autoComplete="name" placeholder="PT Samudera" maxLength={255} autoFocus {...isian('name')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Input label="Alamat email" type="email" autoComplete="email" placeholder="nama@instansi.com" {...isian('email')} />
          <Input label="Nomor WhatsApp" type="tel" autoComplete="tel" placeholder="081234567890" maxLength={30} {...isian('phone_number')} />
          <Input label="Kata sandi" type="password" autoComplete="new-password" minLength={8} helperText={<PanjangSandi sandi={password} />} {...isian('password')} />
          <Input label="Ulangi kata sandi" type="password" autoComplete="new-password" helperText={<CocokSandi sandi={password} ulangan={password_confirmation} />} {...isian('password_confirmation')} />
        </div>
        <Button type="submit" size="lg" loading={isLoading} berhasil={selesai} className="w-full">Buat akun</Button>
        <p className="text-sm leading-relaxed text-slate-600">
          Dengan mendaftar, Anda menyetujui{' '}
          <Link to="/syarat-layanan" target="_blank" className="font-semibold text-slate-900 underline underline-offset-4">Syarat layanan</Link> dan{' '}
          <Link to="/kebijakan-privasi" target="_blank" className="font-semibold text-slate-900 underline underline-offset-4">Kebijakan privasi</Link>.
        </p>
      </form>
    </AuthLayout>
  );
}
