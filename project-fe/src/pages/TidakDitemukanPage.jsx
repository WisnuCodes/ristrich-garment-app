import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import Button from '../components/atoms/Button';
import { useJudul } from '../hooks/useJudul';
import { useAuthStore } from '../stores/authStore';

export default function TidakDitemukanPage() {
  const { pathname } = useLocation();
  useJudul('Halaman tidak ditemukan');
  const admin = useAuthStore((s) => s.user?.role === 'admin');
  const tujuan = admin
    ? [['/admin/dashboard', 'Dashboard'], ['/admin/pesanan', 'Pesanan']]
    : [['/', 'Ke beranda'], ['/layanan', 'Produk & Harga'], ['/lacak', 'Lacak pesanan']];

  return (
    <MainLayout>
      <section className="max-w-xl py-12 sm:py-20">
        <p className="text-sm font-semibold text-slate-600 tabular-nums">Galat 404</p>
        <h1 className="mt-2 font-display text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">Halaman tidak ditemukan</h1>
        <p className="mt-4 leading-relaxed text-slate-600">
          Tidak ada halaman di <span className="font-semibold text-slate-900 [overflow-wrap:anywhere]">{pathname}</span>. Tautannya mungkin salah ketik atau halamannya sudah dipindah.
        </p>
        <div className="mt-8 flex flex-wrap gap-2">
          {tujuan.map(([to, label], i) => (
            <Button key={to} component={Link} to={to} size="lg" variant={i ? 'secondary' : 'primary'}>{label}</Button>
          ))}
        </div>
      </section>
    </MainLayout>
  );
}
