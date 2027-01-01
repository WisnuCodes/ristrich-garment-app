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

const MENU = [
  ['Produksi', [
    ['dashboard', 'Dashboard', IkonDasbor],
    ['pesanan', 'Pesanan', IkonNota],
    ['kalender', 'Kalender', IkonKalender],
    ['stok', 'Stok bahan', IkonKain],
  ]],
  ['Pelanggan', [
    ['chat', 'Chat pelanggan', IkonChat],
    ['garansi', 'Garansi', IkonPerisai],
    ['ulasan', 'Ulasan', IkonUlasan],
    ['pelanggan', 'Data pelanggan', IkonOrang],
  ]],
  ['Usaha', [
    ['laporan', 'Laporan', IkonGrafik],
    ['konten', 'Konten situs', IkonFoto],
  ]],
];

// Tiap halaman memasang layoutnya sendiri, jadi letak menu sebelumnya disimpan di luar komponen.
let letakLama = null;

function MenuAdmin({ aktif, saatPilih }) {
  const nav = React.useRef(null);
  const chatBelumDibaca = useKabarStore((s) => s.chatBelumDibaca);

  React.useLayoutEffect(() => {
    const tautan = nav.current.querySelector('[aria-current]');
    if (!tautan?.offsetParent) return;
    if (letakLama !== null && letakLama !== tautan.offsetTop) tautan.style.setProperty('--dari', `${letakLama - tautan.offsetTop}px`);
    letakLama = tautan.offsetTop;
  }, [aktif]);

  return (
    <nav ref={nav} aria-label="Menu admin" className="relative space-y-5 pt-4">
      {MENU.map(([kelompok, isi]) => (
        <div key={kelompok}>
          <p id={`menu-${kelompok}`} className="px-3 pb-1 text-xs font-medium text-slate-600">{kelompok}</p>
          <ul aria-labelledby={`menu-${kelompok}`} className="space-y-0.5">
            {isi.map(([key, label, Ikon]) => {
              const jumlah = key === 'chat' ? chatBelumDibaca : 0;
              return (
                <li key={key}>
                  <Link to={`/admin/${key}`} onClick={saatPilih} aria-current={aktif === key ? 'page' : undefined} className="menu-admin">
                    <Ikon fontSize="small" />{label}
                    <Hitungan jumlah={jumlah} className="ml-auto" />
                    {jumlah > 0 && <span className="sr-only">{jumlah} pesan belum dibaca</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

export function AdminLayout({ children, activeTab = 'dashboard', title = 'Dashboard Administrator' }) {
  const { isLoading } = useAuth();
  const [open, setOpen] = React.useState(false);

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-slate-900 text-white">
        <Spinner size={36} label="Memverifikasi izin akses admin..." />
      </div>
    );
  }

  const navigation = (
    <div className="relative flex flex-col h-full overflow-y-auto px-3 pb-3">
      <MenuAdmin aktif={activeTab} saatPilih={() => setOpen(false)} />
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
        {/* relative: teks sr-only yang absolut harus terpotong di sini, bukan memanjangkan halaman. */}
        <main className="admin-lembar relative min-w-0 flex-1 bg-white border border-[#e8eaec] rounded-[16px] overflow-y-auto p-4 sm:p-6 xl:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
