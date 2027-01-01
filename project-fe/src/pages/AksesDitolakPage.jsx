import { Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import HalamanGalat from '../components/organisms/HalamanGalat';
import Button from '../components/atoms/Button';
import { useJudul } from '../hooks/useJudul';
import { useAuthStore } from '../stores/authStore';

export default function AksesDitolakPage() {
  const { user, logout, isLoading } = useAuthStore();
  useJudul('Khusus admin');

  return (
    <MainLayout>
      <HalamanGalat
        kode="403"
        judul="Halaman ini khusus admin"
        aksi={<>
          <Button component={Link} to="/riwayat" size="lg">Pesanan Saya</Button>
          <Button size="lg" variant="secondary" loading={isLoading} onClick={logout}>Ganti akun</Button>
        </>}
      >
        Anda masuk sebagai <span className="font-semibold text-slate-950 [overflow-wrap:anywhere]">{user?.email}</span>, akun pelanggan. Kalau Anda admin workshop, keluar dulu lalu masuk dengan akun admin.
      </HalamanGalat>
    </MainLayout>
  );
}
