import React, { useEffect } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigationType } from 'react-router-dom';

// Route Guards
import { ProtectedRoute, GuestRoute } from './components/guards/RouteGuard';

// Public & Customer Pages
import HomePage from './pages/HomePage';
import ProfilPage from './pages/ProfilPage';
import LayananPage from './pages/LayananPage';
import LayananDetailPage from './pages/LayananDetailPage';
import PortofolioPage from './pages/PortofolioPage';
import PortofolioDetailPage from './pages/PortofolioDetailPage';
import LacakPage from './pages/LacakPage';
import PesanPage from './pages/PesanPage';
import SuksesPage from './pages/SuksesPage';
import RiwayatPage from './pages/RiwayatPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import LupaSandiPage from './pages/LupaSandiPage';
import AturSandiPage from './pages/AturSandiPage';
import AkunPage from './pages/AkunPage';
import UlasanPage from './pages/UlasanPage';
import { PrivasiPage, SyaratPage } from './pages/KetentuanPage';
import TidakDitemukanPage from './pages/TidakDitemukanPage';

// Admin Pages
import DashboardPage from './pages/admin/DashboardPage';
import PesananPage from './pages/admin/PesananPage';
import KalenderPage from './pages/admin/KalenderPage';
import LaporanPage from './pages/admin/LaporanPage';
import PelangganPage from './pages/admin/PelangganPage';
import StokPage from './pages/admin/StokPage';
import KontenPage from './pages/admin/KontenPage';
import ChatPage from './pages/admin/ChatPage';
import GaransiPage from './pages/admin/GaransiPage';
import AdminUlasanPage from './pages/admin/UlasanPage';

import { useJudulRute } from './hooks/useJudul';
import KabarSekilas from './components/organisms/KabarSekilas';
import { useKabarLangsung } from './hooks/useKabarLangsung';

export default function App() {
  useKabarLangsung();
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
    </>
  );
}
