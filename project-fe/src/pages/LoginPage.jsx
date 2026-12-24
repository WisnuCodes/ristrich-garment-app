import React, { useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout from '../components/templates/AuthLayout';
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError(null);

    if (!email.trim() || !password.trim()) {
      setLocalError('Harap isi alamat email dan password Anda.');
      return;
    }

    try {
      const res = await login({ email: email.trim(), password });
      const user = res.data?.user;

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
      setLocalError(err.response.data?.message || 'Email atau password yang Anda masukkan tidak valid.');
    }
  };

  return (
    <AuthLayout
      title="Masuk ke Akun"
      subtitle="Akses portal pemesanan, pantau status produksi, dan kelola riwayat pesanan."
      maxWidth="max-w-sm"
    >
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {localError ? <Pemberitahuan>{localError}</Pemberitahuan> : <Pemberitahuan sukses>{state?.pesan}</Pemberitahuan>}

        <Input
          label="Alamat Email"
          type="email"
          placeholder="nama@instansi.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoFocus
        />

        <Input
          label="Kata Sandi / Password"
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <div className="text-right">
          <Link to="/lupa-sandi" className="inline-block py-1 text-xs font-semibold text-slate-900 underline underline-offset-4">
            Lupa kata sandi?
          </Link>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="md"
            loading={isLoading}
            className="w-full justify-center font-bold py-2.5"
          >
            Masuk Sekarang
          </Button>
        </div>

        <div className="text-center pt-3">
          <p className="text-xs text-slate-500">
            Belum memiliki akun pelanggan?{' '}
            <Link
              to={redirect ? `/register?redirect=${encodeURIComponent(redirect)}` : '/register'}
              className="text-slate-900 font-bold hover:underline"
            >
              Daftar di sini
            </Link>
          </p>
        </div>
      </form>
    </AuthLayout>
  );
}
