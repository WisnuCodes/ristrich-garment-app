import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout from '../components/templates/AuthLayout';
import Input from '../components/atoms/Input';
import Button from '../components/atoms/Button';
import Pemberitahuan from '../components/molecules/Pemberitahuan';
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
      title="Buat Kata Sandi Baru"
      subtitle={email ? `Untuk akun ${email}` : undefined}
    >
      {token && email ? (
        <form onSubmit={simpan} className="space-y-3.5">
          <Pemberitahuan>{galat.umum}</Pemberitahuan>
          <Input
            label="Kata Sandi Baru"
            name="password"
            type="password"
            autoComplete="new-password"
            helperText="Minimal 8 karakter."
            minLength={8}
            value={form.password}
            onChange={ubah}
            error={galat.password}
            required
            autoFocus
          />
          <Input
            label="Ulangi Kata Sandi Baru"
            name="password_confirmation"
            type="password"
            autoComplete="new-password"
            value={form.password_confirmation}
            onChange={ubah}
            required
          />
          <div className="pt-2">
            <Button type="submit" loading={proses} className="w-full justify-center">
              Simpan Kata Sandi
            </Button>
          </div>
        </form>
      ) : (
        <Pemberitahuan>Tautan ini tidak lengkap. Buka lagi dari email, atau minta tautan baru.</Pemberitahuan>
      )}
      <p className="text-center pt-4 text-xs text-slate-500">
        Tautan tidak berlaku?{' '}
        <Link to="/lupa-sandi" className="text-slate-900 font-bold hover:underline">Minta tautan baru</Link>
      </p>
    </AuthLayout>
  );
}
