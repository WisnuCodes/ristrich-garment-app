import { useEffect, useState } from 'react';
import MainLayout from '../components/templates/MainLayout';
import Input from '../components/atoms/Input';
import Button from '../components/atoms/Button';
import Kata from '../components/atoms/Kata';
import LabelJahit from '../components/molecules/LabelJahit';
import BukuAlamat from '../components/organisms/BukuAlamat';
import Pemberitahuan from '../components/molecules/Pemberitahuan';
import { authService } from '../services/authService';
import { useAuthStore } from '../stores/authStore';
import { bacaGalat } from '../utils/formatters';

const SANDI_KOSONG = { current_password: '', password: '', password_confirmation: '' };

function useFormAkun(awal, kirim) {
  const [form, setForm] = useState(awal);
  const [status, setStatus] = useState({});

  return {
    form,
    setForm,
    status,
    isian: (name) => ({
      name,
      value: form[name],
      onChange: (e) => setForm({ ...form, [name]: e.target.value }),
      error: status.galat?.[name],
    }),
    simpan: async (e) => {
      e.preventDefault();
      setStatus({ proses: true });
      try {
        setStatus({ sukses: (await kirim(form)).message });
      } catch (err) {
        setStatus({ galat: bacaGalat(err) });
      }
    },
  };
}

function Bagian({ judul, keterangan, formAkun, tombol, children }) {
  const { status, simpan } = formAkun;
  return (
    <section className="akun-bagian">
      <div>
        <h2 className="font-display text-2xl font-bold tracking-tight text-slate-950">{judul}</h2>
        <p className="mt-1 max-w-sm leading-relaxed text-slate-600">{keterangan}</p>
      </div>
      <form onSubmit={simpan} className="akun-kartu space-y-4">
        {children}
        <Pemberitahuan sukses>{status.sukses}</Pemberitahuan>
        <Pemberitahuan>{status.galat?.umum}</Pemberitahuan>
        <Button type="submit" size="lg" loading={status.proses} berhasil={status.sukses}>{tombol}</Button>
      </form>
    </section>
  );
}

export default function AkunPage() {
  const user = useAuthStore((s) => s.user);

  const profil = useFormAkun(
    { name: user.name, email: user.email, phone_number: user.phone_number || '', current_password: '' },
    async (form) => {
      const res = await authService.ubahProfil(form);
      useAuthStore.setState({ user: res.data });
      return res;
    }
  );
  // Profil tersimpan di browser bisa lebih lama dari data server yang menyusul dimuat.
  const { name, email, phone_number } = user;
  const { setForm } = profil;
  useEffect(() => {
    setForm({ name, email, phone_number: phone_number || '', current_password: '' });
  }, [name, email, phone_number, setForm]);

  const sandi = useFormAkun(SANDI_KOSONG, async (form) => {
    const res = await authService.ubahSandi(form);
    sandi.setForm(SANDI_KOSONG);
    return res;
  });

  return (
    <MainLayout activePage="/akun" fullWidth>
      <section aria-labelledby="akun-judul" className="akun-kepala">
        <div className="akun-teks">
          <h1 id="akun-judul" className="kata-muat font-display text-4xl font-bold tracking-tight lg:text-6xl lg:leading-[1.05]"><Kata>Akun saya</Kata></h1>
          <p className="mt-3 max-w-md text-base leading-relaxed text-slate-700 lg:text-lg">{user.role === 'pelanggan' ? 'Data ini dipakai untuk menghubungi Anda dan mengirim pesanan.' : 'Data ini dipakai untuk masuk ke panel admin.'}</p>
        </div>
        <div className="akun-foto">
          <img src="/foto/jahitan.webp" alt="" className="absolute inset-0 h-full w-full object-cover" />
          {/* Kunci baru setelah profil tersimpan, supaya labelnya dijahit ulang. */}
          <LabelJahit key={`${name}${email}${phone_number}`} judul={profil.form.name.trim() || 'Nama Anda'} baris={profil.form.phone_number || profil.form.email} />
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">

      <Bagian
        judul="Profil"
        keterangan="Nama dan nomor ini dipakai admin untuk menghubungi Anda soal pesanan."
        formAkun={profil}
        tombol="Simpan profil"
      >
        <Input label="Nama lengkap atau instansi" autoComplete="name" required {...profil.isian('name')} />
        <Input label="Nomor WhatsApp" type="tel" autoComplete="tel" required {...profil.isian('phone_number')} />
        <Input label="Alamat email" type="email" autoComplete="email" required {...profil.isian('email')} />
        {profil.form.email.trim() !== user.email && (
          <Input
            label="Kata sandi Anda"
            type="password"
            autoComplete="current-password"
            helperText="Diperlukan karena email dipakai untuk masuk dan memulihkan akun."
            required
            {...profil.isian('current_password')}
          />
        )}
      </Bagian>

      {user.role === 'pelanggan' && <BukuAlamat />}

      <Bagian
        judul="Kata sandi"
        keterangan="Setelah diganti, perangkat lain yang masih masuk akan dikeluarkan."
        formAkun={sandi}
        tombol="Ganti kata sandi"
      >
        <Input label="Kata sandi saat ini" type="password" autoComplete="current-password" required {...sandi.isian('current_password')} />
        <Input label="Kata sandi baru" type="password" autoComplete="new-password" minLength={8} helperText="Minimal 8 karakter." required {...sandi.isian('password')} />
        <Input label="Ulangi kata sandi baru" type="password" autoComplete="new-password" required {...sandi.isian('password_confirmation')} />
      </Bagian>
      </div>
    </MainLayout>
  );
}
