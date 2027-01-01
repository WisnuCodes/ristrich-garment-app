import React, { Suspense, lazy, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigationType } from 'react-router-dom';

// Route Guards
import { ProtectedRoute, GuestRoute } from './components/guards/RouteGuard';

// Halaman yang sering dibuka pertama. Produk dan portofolio saling berpindah dengan animasi, jadi harus sudah siap.
import HomePage from './pages/HomePage';
import LayananPage from './pages/LayananPage';
import LayananDetailPage from './pages/LayananDetailPage';
import PortofolioPage from './pages/PortofolioPage';
import PortofolioDetailPage from './pages/PortofolioDetailPage';

import { useJudulRute } from './hooks/useJudul';
import Spinner from './components/atoms/Spinner';
import KabarSekilas from './components/organisms/KabarSekilas';
import { useAuthStore } from './stores/authStore';

// Halaman lain diunduh hanya saat dibuka, supaya kunjungan pertama ringan.
const ProfilPage = lazy(() => import('./pages/ProfilPage'));
const LacakPage = lazy(() => import('./pages/LacakPage'));
const PesanPage = lazy(() => import('./pages/PesanPage'));
const SuksesPage = lazy(() => import('./pages/SuksesPage'));
const RiwayatPage = lazy(() => import('./pages/RiwayatPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const LupaSandiPage = lazy(() => import('./pages/LupaSandiPage'));
const AturSandiPage = lazy(() => import('./pages/AturSandiPage'));
const AkunPage = lazy(() => import('./pages/AkunPage'));
const UlasanPage = lazy(() => import('./pages/UlasanPage'));
const TidakDitemukanPage = lazy(() => import('./pages/TidakDitemukanPage'));
const PrivasiPage = lazy(() => import('./pages/KetentuanPage').then((m) => ({ default: m.PrivasiPage })));
const SyaratPage = lazy(() => import('./pages/KetentuanPage').then((m) => ({ default: m.SyaratPage })));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage'));
const PesananPage = lazy(() => import('./pages/admin/PesananPage'));
const KalenderPage = lazy(() => import('./pages/admin/KalenderPage'));
const LaporanPage = lazy(() => import('./pages/admin/LaporanPage'));
const PelangganPage = lazy(() => import('./pages/admin/PelangganPage'));
const StokPage = lazy(() => import('./pages/admin/StokPage'));
const KontenPage = lazy(() => import('./pages/admin/KontenPage'));
const ChatPage = lazy(() => import('./pages/admin/ChatPage'));
const GaransiPage = lazy(() => import('./pages/admin/GaransiPage'));
const AdminUlasanPage = lazy(() => import('./pages/admin/UlasanPage'));

// Sambungan langsung hanya dipakai pengguna yang sudah masuk.
const KabarLangsung = lazy(() => import('./components/organisms/KabarLangsung'));

export default function App() {
  const masuk = useAuthStore((s) => Boolean(s.user?.id));
  const { pathname } = useLocation();
  useJudulRute(pathname);
  const tombolKembali = useNavigationType() === 'POP';

  useEffect(() => {
    if (!tombolKembali) window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <>
    <KabarSekilas />
    {masuk && <Suspense fallback={null}><KabarLangsung /></Suspense>}
    <Suspense fallback={<div className="grid min-h-screen place-items-center"><Spinner label="Memuat halaman..." /></div>}>
    <Routes>
      {/* 1. RUTE INFORMASI PUBLIK (Bebas diakses tanpa login) */}
      <Route path="/" element={<HomePage />} />
      <Route path="/profil" element={<ProfilPage />} />
      <Route path="/layanan" element={<LayananPage />} />
      <Route path="/layanan/:id" element={<LayananDetailPage />} />
      <Route path="/portofolio" element={<PortofolioPage />} />
      <Route path="/portofolio/:id" element={<PortofolioDetailPage />} />
      <Route path="/ulasan" element={<UlasanPage />} />
      <Route path="/lacak" element={<LacakPage />} />
      <Route path="/sukses" element={<SuksesPage />} />
      <Route path="/pesan" element={<PesanPage />} />
      <Route path="/syarat-layanan" element={<SyaratPage />} />
      <Route path="/kebijakan-privasi" element={<PrivasiPage />} />

      {/* 2. RUTE GUEST ONLY (Cegah akses jika pengguna sudah terautentikasi) */}
      <Route
        path="/login"
        element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        }
      />
      <Route
        path="/register"
        element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        }
      />

      <Route
        path="/lupa-sandi"
        element={
          <GuestRoute>
            <LupaSandiPage />
          </GuestRoute>
        }
      />
      {/* Tautan email harus tetap terbuka walau perangkat ini masih masuk. */}
      <Route path="/atur-sandi" element={<AturSandiPage />} />

      {/* 3. RUTE KHUSUS PELANGGAN TERDAFTAR (Protected) */}
      <Route
        path="/riwayat"
        element={
          <ProtectedRoute allowedRoles={['pelanggan', 'admin']}>
            <RiwayatPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/akun"
        element={
          <ProtectedRoute>
            <AkunPage />
          </ProtectedRoute>
        }
      />

      {/* 4. RUTE ADMINISTRATOR WORKSHOP (Protected Strict Admin) */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/pesanan"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <PesananPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/kalender"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <KalenderPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/laporan"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <LaporanPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/pelanggan"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <PelangganPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/konten"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <KontenPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/stok"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <StokPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/chat"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <ChatPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/garansi"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <GaransiPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/ulasan"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminUlasanPage />
          </ProtectedRoute>
        }
      />
      <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

      {/* 5. FALLBACK / 404 NOT FOUND */}
      <Route path="*" element={<TidakDitemukanPage />} />
    </Routes>
    </Suspense>
    </>
  );
}
