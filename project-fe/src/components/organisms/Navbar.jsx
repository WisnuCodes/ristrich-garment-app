import React, { useState, useEffect } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import AccountCircleOutlined from '@mui/icons-material/AccountCircleOutlined';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import Lonceng from './Lonceng';
import { useAuthStore } from '../../stores/authStore';


export function Navbar() {
  const toggle = React.useRef(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout, initAuth } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);
  const navLinks = [
    { label: 'Beranda', path: '/' },
    { label: 'Katalog Layanan', path: '/layanan' },
    { label: 'Portofolio', path: '/portofolio' },
    { label: 'Profil Workshop', path: '/profil' },
    { label: 'Lacak Resi', path: '/lacak' },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const admin = user?.role === 'admin';
  const action = 'inline-flex items-center justify-center min-h-11 rounded-lg px-4 xl:px-3 whitespace-nowrap text-sm font-semibold transition-colors';

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200"
      onKeyDown={event => {
        if (event.key === 'Escape' && mobileOpen) {
          setMobileOpen(false);
          toggle.current.focus();
        }
      }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 h-16 xl:h-20">
        <Link to="/" className="flex items-center gap-3 min-h-11">
          <span aria-hidden="true" className="grid place-items-center h-10 w-10 rounded-lg bg-slate-950 text-amber-400 font-black tracking-tighter">RG</span>
          <span className="font-display font-bold text-sm sm:text-base tracking-tight text-slate-950">
            CV Ristrich Garment
            <span className="block text-[10px] uppercase tracking-[0.16em] font-medium text-slate-600">Konveksi Cimahi</span>
          </span>
        </Link>
        <div className="flex items-center gap-1 xl:order-last">
          {isAuthenticated && <Lonceng />}
          <button ref={toggle} type="button" aria-expanded={mobileOpen} aria-controls="site-menu"
            aria-label={mobileOpen ? 'Tutup menu' : 'Buka menu'}
            onClick={() => setMobileOpen(!mobileOpen)}
            className="xl:hidden w-11 h-11 rounded-lg hover:bg-slate-100">
            {mobileOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
        <div id="site-menu" className={`${mobileOpen ? 'flex' : 'hidden'} absolute top-full inset-x-0 flex-col bg-white border-b border-slate-200 px-4 pb-5 max-h-[calc(100dvh-4rem)] overflow-auto xl:static xl:flex xl:flex-row xl:items-center xl:flex-1 xl:p-0 xl:border-0 xl:overflow-visible`}>
          <nav aria-label="Navigasi utama" className="flex flex-col xl:flex-row xl:mx-auto gap-1">
            {navLinks.map(({path, label}) => (
              <NavLink key={path} to={path} end={path === '/'}
                className={({isActive}) => `relative flex items-center min-h-11 px-3 xl:px-2.5 rounded-lg whitespace-nowrap text-[13px] font-semibold transition-colors ${isActive
                  ? 'text-slate-950 bg-slate-100 xl:bg-transparent xl:after:absolute xl:after:bottom-0 xl:after:inset-x-2.5 xl:after:h-[3px] xl:after:bg-amber-500'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950'}`}>
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="grid grid-cols-2 items-center gap-2 mt-3 pt-3 border-t border-slate-200 xl:flex xl:mt-0 xl:pt-0 xl:border-0">
            {isAuthenticated ? (
              <>
                <Link to={admin ? '/admin/dashboard' : '/riwayat'} className={action + ' gap-2 hover:bg-slate-100'}>
                  {admin ? <DashboardOutlinedIcon fontSize="small" /> : <ReceiptLongOutlinedIcon fontSize="small" />}
                  {admin ? 'Panel Admin' : 'Pesanan Saya'}
                </Link>
                <Link to="/akun" aria-label="Akun saya" title="Akun saya"
                  className="inline-flex items-center justify-center gap-1 min-h-11 min-w-11 rounded-lg text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-slate-950">
                  <AccountCircleOutlined fontSize="small" /> <span className="xl:hidden">Akun</span>
                </Link>
                <button type="button" onClick={handleLogout} aria-label="Keluar dari akun"
                  className="col-span-2 min-h-11 min-w-11 rounded-lg text-sm font-semibold hover:bg-rose-50 text-slate-600 hover:text-rose-700">
                  <LogoutOutlinedIcon fontSize="small" /> <span className="xl:hidden">Keluar</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className={action + ' hover:bg-slate-100'}>Masuk</Link>
                <Link to="/register" className={action + ' border border-slate-500 hover:bg-slate-100'}>Daftar</Link>
              </>
            )}
            <Link to="/pesan" className={action + ' col-span-2 bg-amber-500 text-slate-950 hover:bg-amber-400'}>Pesan Busana</Link>
          </div>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
