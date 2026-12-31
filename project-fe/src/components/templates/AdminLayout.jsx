import React from 'react';
import { Link } from 'react-router-dom';
import { IkonChat, IkonDasbor, IkonFoto, IkonGrafik, IkonKain, IkonKalender, IkonMenu, IkonNota, IkonOrang, IkonPanahKiri, IkonPerisai, IkonTutup, IkonUlasan } from '../atoms/ikon';
import Drawer from '@mui/material/Drawer';
import './admin.css';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../atoms/Spinner';
import Inisial from '../atoms/Inisial';
import Lonceng from '../organisms/Lonceng';
import MenuAkun from '../organisms/MenuAkun';
import Hitungan from '../atoms/Hitungan';
import { useKabarStore } from '../../stores/kabarStore';

export function AdminLayout({ children, activeTab = 'dashboard', title = 'Dashboard Administrator' }) {
  const { isLoading } = useAuth();
  const [open, setOpen] = React.useState(false);
  const chatBelumDibaca = useKabarStore((s) => s.chatBelumDibaca);

  const menuItems = [
    { key: 'dashboard', label: 'Dashboard', path: '/admin/dashboard', icon: <IkonDasbor fontSize="small" /> },
    { key: 'pesanan', label: 'Pesanan', path: '/admin/pesanan', icon: <IkonNota fontSize="small" /> },
    { key: 'kalender', label: 'Kalender', path: '/admin/kalender', icon: <IkonKalender fontSize="small" /> },
    { key: 'laporan', label: 'Laporan', path: '/admin/laporan', icon: <IkonGrafik fontSize="small" /> },
    { key: 'chat', label: 'Chat pelanggan', path: '/admin/chat', icon: <IkonChat fontSize="small" />, jumlah: chatBelumDibaca },
    { key: 'garansi', label: 'Garansi', path: '/admin/garansi', icon: <IkonPerisai fontSize="small" /> },
    { key: 'ulasan', label: 'Ulasan', path: '/admin/ulasan', icon: <IkonUlasan fontSize="small" /> },
    { key: 'stok', label: 'Stok bahan', path: '/admin/stok', icon: <IkonKain fontSize="small" /> },
    { key: 'pelanggan', label: 'Pelanggan', path: '/admin/pelanggan', icon: <IkonOrang fontSize="small" /> },
    { key: 'konten', label: 'Konten situs', path: '/admin/konten', icon: <IkonFoto fontSize="small" /> },
  ];

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-slate-900 text-white">
        <Spinner size={36} label="Memverifikasi izin akses admin..." />
      </div>
    );
  }

  const navigation = (
    <div className="flex flex-col h-full overflow-y-auto px-3 pb-3">
      <nav aria-label="Menu admin" className="space-y-1 pt-5">
        {menuItems.map(item => (
          <Link key={item.key} to={item.path} onClick={() => setOpen(false)}
            aria-current={activeTab === item.key ? 'page' : undefined}
            className="flex items-center gap-3 min-h-11 px-3 rounded-lg font-medium text-sm text-slate-600 hover:bg-slate-100 aria-[current=page]:bg-slate-900 aria-[current=page]:text-white aria-[current=page]:[&>svg]:text-amber-400">
            {item.icon}{item.label}
            <Hitungan jumlah={item.jumlah} className="ml-auto" />
            {item.jumlah > 0 && <span className="sr-only">{item.jumlah} pesan belum dibaca</span>}
          </Link>
        ))}
      </nav>
      <div className="mt-auto pt-8 text-sm">
        <Link to="/" className="flex gap-3 items-center min-h-11 px-3 rounded-lg font-medium hover:bg-slate-100">
          <IkonPanahKiri fontSize="small" /> Lihat situs
        </Link>
      </div>
    </div>
  );

  return (
    <div className="admin-frame h-[100dvh] overflow-hidden bg-[#f9fbfc] text-slate-900 flex flex-col">
      <header className="h-[48px] shrink-0 flex items-center pr-4 lg:pl-5">
        <button aria-label="Buka menu admin" aria-expanded={open} onClick={() => setOpen(true)} className="lg:hidden ml-1 w-11 h-11 rounded-lg hover:bg-slate-100"><IkonMenu /></button>
        <div className="flex gap-2 items-center lg:w-[208px]">
          <Inisial ukuran="kecil" />
          <span className="font-bold tracking-tight">Ristrich Garment</span>
        </div>
        <span className="hidden sm:block text-sm text-slate-600 sm:ml-5 lg:ml-0">{title}</span>
        <div className="ml-auto flex shrink-0 items-center gap-1">
          <Lonceng />
          <MenuAkun />
        </div>
      </header>
      <div className="flex flex-1 min-h-0 pb-[8px] pr-[8px] pl-[8px] lg:pl-0">
        <aside className="hidden lg:block w-[228px] shrink-0">{navigation}</aside>
        <Drawer open={open} onClose={() => setOpen(false)}>
          <div className="admin-frame w-[260px] max-w-[90vw] h-full flex flex-col bg-[#f9fbfc]">
            <div className="flex items-center justify-between pl-6 font-semibold">Menu admin
              <button aria-label="Tutup menu" onClick={() => setOpen(false)} className="w-11 h-11 rounded-lg hover:bg-slate-100"><IkonTutup /></button>
            </div>
            {navigation}
          </div>
        </Drawer>
        <main className="min-w-0 flex-1 bg-white border border-[#e8eaec] rounded-[16px] overflow-y-auto p-4 sm:p-6 xl:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
