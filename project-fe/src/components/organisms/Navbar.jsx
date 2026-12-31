import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import Inisial from '../atoms/Inisial';
import Lonceng from './Lonceng';
import MenuAkun from './MenuAkun';
import { useAuthStore } from '../../stores/authStore';

const TOMBOL = 'inline-flex h-11 items-center justify-center whitespace-nowrap rounded-lg px-4 text-sm font-semibold transition-colors';

export function Navbar() {
  const toggle = React.useRef(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, initAuth } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  const admin = user?.role === 'admin';
  const navLinks = [
    { label: 'Beranda', path: '/' },
    { label: 'Produk & Harga', path: '/layanan' },
    { label: 'Portofolio', path: '/portofolio' },
    { label: 'Tentang Kami', path: '/profil' },
    { label: 'Lacak Resi', path: '/lacak' },
    ...(isAuthenticated && !admin ? [{ label: 'Pesanan Saya', path: '/riwayat' }] : []),
  ];
  // Akun admin tidak bisa membuat pesanan, jadi tombol utamanya menuju panel.
  const utama = admin ? { label: 'Panel Admin', path: '/admin/dashboard' } : { label: 'Pesan Busana', path: '/pesan' };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200"
      onKeyDown={event => {
        if (event.key === 'Escape' && mobileOpen) {
          setMobileOpen(false);
          toggle.current.focus();
        }
      }}>
      <div className="max-w-7xl mx-auto flex h-16 items-center gap-2 px-4 sm:px-6 lg:px-8 xl:h-[72px]">
        <Link to="/" className="mr-auto flex min-h-11 min-w-0 items-center gap-2.5 xl:mr-8">
          <Inisial />
          <span className="min-w-0 font-display">
            <span className="block truncate text-[15px] font-bold leading-5 tracking-tight text-slate-950">Ristrich Garment</span>
            <span className="block truncate text-xs leading-4 text-slate-600">Konveksi Cimahi</span>
          </span>
        </Link>

        <div id="site-menu" className={`${mobileOpen ? 'block' : 'hidden'} absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-auto border-b border-slate-200 bg-white px-4 pb-4 pt-2 sm:px-6 xl:static xl:mr-auto xl:block xl:h-full xl:overflow-visible xl:border-0 xl:p-0`}>
          <nav aria-label="Navigasi utama" className="flex flex-col xl:h-full xl:flex-row">
            {navLinks.map(({ path, label }) => (
              <NavLink key={path} to={path} end={path === '/'}
                className={({ isActive }) => `relative flex min-h-12 items-center whitespace-nowrap border-b border-slate-100 text-[15px] transition-colors last:border-0 xl:border-0 xl:px-3 xl:text-sm xl:after:absolute xl:after:inset-x-3 xl:after:-bottom-px xl:after:h-0.5 ${isActive
                  ? 'font-semibold text-slate-950 before:absolute before:inset-y-3 before:-left-4 before:w-[3px] before:bg-amber-500 sm:before:-left-6 xl:before:hidden xl:after:bg-amber-500'
                  : 'font-medium text-slate-600 hover:text-slate-950 xl:hover:after:bg-slate-300'}`}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className={`mt-2 grid gap-2 xl:hidden ${isAuthenticated ? 'sm:hidden' : 'grid-cols-2'}`}>
            {!isAuthenticated && (
              <>
                <Link to="/login" className={`${TOMBOL} border border-slate-300 hover:bg-slate-100`}>Masuk</Link>
                <Link to="/register" className={`${TOMBOL} border border-slate-300 hover:bg-slate-100`}>Daftar</Link>
              </>
            )}
            <Link to={utama.path} className={`${TOMBOL} col-span-full bg-amber-500 text-slate-950 hover:bg-amber-400 sm:hidden`}>{utama.label}</Link>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          {isAuthenticated ? (
            <>
              <Lonceng />
              <MenuAkun />
            </>
          ) : (
            <div className="hidden items-center gap-1 xl:flex">
              <Link to="/login" className={`${TOMBOL} text-slate-700 hover:bg-slate-100 hover:text-slate-950`}>Masuk</Link>
              <Link to="/register" className={`${TOMBOL} border border-slate-300 text-slate-900 hover:bg-slate-100`}>Daftar</Link>
            </div>
          )}
          <Link to={utama.path} className={`${TOMBOL} ml-2 !hidden bg-amber-500 text-slate-950 hover:bg-amber-400 sm:!inline-flex`}>{utama.label}</Link>
          <button ref={toggle} type="button" aria-expanded={mobileOpen} aria-controls="site-menu"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="grid h-11 w-11 place-items-center rounded-lg text-slate-800 hover:bg-slate-100 xl:hidden">
            {mobileOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
