import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/templates/AuthLayout';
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
      title="Lupa Kata Sandi"
      subtitle="Isi email akun Anda. Kami kirim tautan untuk membuat kata sandi baru."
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
        <form onSubmit={kirim} className="space-y-3.5">
          <Pemberitahuan>{gagal}</Pemberitahuan>
          <Input
            label="Alamat Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="nama@instansi.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus
          />
          <div className="pt-2">
            <Button type="submit" loading={proses} className="w-full justify-center">
              Kirim Tautan
            </Button>
          </div>
        </form>
      )}
      <p className="text-center pt-4 text-xs text-slate-500">
        Sudah ingat?{' '}
        <Link to="/login" className="text-slate-900 font-bold hover:underline">Kembali masuk</Link>
      </p>
    </AuthLayout>
  );
}
