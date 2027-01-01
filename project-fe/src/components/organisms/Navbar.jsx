import React, { useState, useEffect, useLayoutEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { IkonMenu, IkonTutup } from '../atoms/ikon';
import Inisial from '../atoms/Inisial';
import Lonceng from './Lonceng';
import MenuAkun from './MenuAkun';
import { useAuthStore } from '../../stores/authStore';

// Tiap halaman memasang navbar baru. Letak terakhir disimpan supaya jahitannya bergeser dari menu sebelumnya.
let letak = { x: 0, w: 0 };

export function Navbar() {
  const toggle = React.useRef(null);
  const menu = React.useRef(null);
  const jahitan = React.useRef(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, initAuth } = useAuthStore();
  const location = useLocation();

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  const jahit = ({ x, w }) => {
    jahitan.current.style.translate = `${x}px`;
    jahitan.current.style.width = `${w}px`;
  };
  const tunjuk = (tautan) => jahit(tautan ? { x: tautan.offsetLeft + 12, w: tautan.offsetWidth - 24 } : { ...letak, w: 0 });
  // Pindah halaman melepas navbar selagi kursor atau fokus masih di dalamnya.
  const kembali = () => menu.current && tunjuk(menu.current.querySelector('[aria-current="page"]'));

  useLayoutEffect(() => { jahit(letak); }, []);

  useEffect(() => {
    const amati = new ResizeObserver(() => {
      if (!menu.current) return;
      const aktif = menu.current.querySelector('[aria-current="page"]');
      letak = aktif ? { x: aktif.offsetLeft + 12, w: aktif.offsetWidth - 24 } : { ...letak, w: 0 };
      jahit(letak);
    });
    amati.observe(menu.current);
    return () => amati.disconnect();
  }, [location.pathname]);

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
    <header className="atas sticky top-0 z-40 [view-transition-name:navigasi]"
      onKeyDown={event => {
        if (event.key === 'Escape' && mobileOpen) {
          setMobileOpen(false);
          toggle.current.focus();
        }
      }}>
      <div className="max-w-7xl mx-auto flex h-16 items-center gap-2 px-4 sm:px-6 lg:px-8 xl:h-[72px]">
        <Link to="/" className="mr-auto flex min-h-11 min-w-0 items-center gap-2.5 xl:mr-8">
          <Inisial className="atas-tanda" />
          <span className="min-w-0 font-display">
            <span className="block truncate text-[15px] font-bold leading-5 tracking-tight text-white">Ristrich Garment</span>
            <span className="block truncate text-xs leading-4 text-slate-300">Konveksi Cimahi</span>
          </span>
        </Link>

        <div id="site-menu" className={`atas-menu ${mobileOpen ? 'block' : 'hidden'} xl:block`}>
          <nav ref={menu} aria-label="Navigasi utama" className="atas-daftar" onPointerLeave={kembali} onBlur={kembali}>
            <span ref={jahitan} aria-hidden="true" className="atas-jahitan" />
            {navLinks.map(({ path, label }, i) => (
              <NavLink key={path} to={path} end={path === '/'} className="atas-tautan" style={{ '--i': i }}
                onPointerEnter={(e) => tunjuk(e.currentTarget)} onFocus={(e) => tunjuk(e.currentTarget)}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className={`mt-8 grid gap-3 xl:hidden ${isAuthenticated ? 'sm:hidden' : 'grid-cols-2'}`}>
            {!isAuthenticated && (
              <>
                <Link to="/login" className="tombol tombol-secondary tombol-lg">Masuk</Link>
                <Link to="/register" className="tombol tombol-secondary tombol-lg">Daftar</Link>
              </>
            )}
            <Link to={utama.path} className="tombol tombol-accent tombol-lg col-span-full sm:hidden">{utama.label}</Link>
          </div>
        </div>

        <div className="atas-alat flex shrink-0 items-center gap-1">
          {isAuthenticated ? (
            <>
              <Lonceng />
              <MenuAkun />
            </>
          ) : (
            <div className="hidden items-center gap-1 xl:flex">
              <Link to="/login" className="tombol tombol-ghost tombol-md">Masuk</Link>
              <Link to="/register" className="tombol tombol-secondary tombol-md">Daftar</Link>
            </div>
          )}
          <Link to={utama.path} className="tombol tombol-accent tombol-md ml-2 hidden sm:inline-flex">{utama.label}</Link>
          <button ref={toggle} type="button" aria-expanded={mobileOpen} aria-controls="site-menu"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="grid h-11 w-11 place-items-center rounded-lg text-white hover:bg-slate-800 xl:hidden">
            {mobileOpen ? <IkonTutup /> : <IkonMenu />}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
