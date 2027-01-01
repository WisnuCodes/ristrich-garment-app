import { Link, useLocation } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import HalamanGalat from '../components/organisms/HalamanGalat';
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
      <HalamanGalat
        judul="Halaman tidak ditemukan"
        aksi={tujuan.map(([to, label], i) => (
          <Button key={to} component={Link} to={to} size="lg" variant={i ? 'secondary' : 'primary'}>{label}</Button>
        ))}
      >
        Tidak ada halaman di <span className="font-semibold text-slate-950 [overflow-wrap:anywhere]">{pathname}</span>. Tautannya mungkin salah ketik atau halamannya sudah dipindah.
      </HalamanGalat>
    </MainLayout>
  );
}
