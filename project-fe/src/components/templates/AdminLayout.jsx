import React from 'react';
import { Link } from 'react-router-dom';
import { IkonDasbor, IkonGrafik, IkonJarum, IkonMenu, IkonMesinJahit, IkonOrang, IkonPanahKiri, IkonSudutBawah, IkonTutup } from '../atoms/ikon';
import Drawer from '@mui/material/Drawer';
import './admin.css';
import { useAuth } from '../../hooks/useAuth';
import Spinner from '../atoms/Spinner';
import Inisial from '../atoms/Inisial';
import Lonceng from '../organisms/Lonceng';
import MenuAkun from '../organisms/MenuAkun';
import Hitungan from '../atoms/Hitungan';
import { useKabarStore } from '../../stores/kabarStore';

const KELOMPOK = [
  ['produksi', 'Produksi', IkonMesinJahit, [['pesanan', 'Pesanan'], ['kalender', 'Kalender'], ['stok', 'Stok bahan']]],
  ['pelanggan', 'Pelanggan', IkonOrang, [['chat', 'Chat pelanggan'], ['garansi', 'Garansi'], ['ulasan', 'Ulasan'], ['pelanggan', 'Data pelanggan']]],
  ['usaha', 'Usaha', IkonGrafik, [['laporan', 'Laporan'], ['konten', 'Konten situs']]],
];
const KUNCI_TUTUP = 'ristrich_menu_tutup';

function bacaTutup() {
  try {
    const isi = JSON.parse(localStorage.getItem(KUNCI_TUTUP));
    return Array.isArray(isi) ? isi : [];
  } catch {
    return [];
  }
}

// Tiap halaman memasang layoutnya sendiri, jadi letak menu sebelumnya disimpan di luar komponen.
let letakLama = null;
let urutLama = {};

/** Grup menu yang bisa dilipat. Anaknya tersambung satu benang, jarumnya berhenti di halaman yang dibuka. */
function GrupMenu({ id, nama, Ikon, isi, aktif, buka, chat, onLipat, saatPilih }) {
  const idIsi = React.useId();
  const urut = isi.findIndex(([key]) => key === aktif);
  const [lama] = React.useState(() => urutLama[id] ?? -0.5);
  const belumDibaca = isi.some(([key]) => key === 'chat') ? chat : 0;

  return (
    <div className="menu-grup" data-buka={buka || undefined}>
      <button type="button" aria-expanded={buka} aria-controls={idIsi} onClick={onLipat} className="menu-admin menu-kepala" data-di-sini={urut >= 0 || undefined}>
        <Ikon fontSize="small" />
        <span className="shrink-0">{nama}</span>
        <span className="menu-ringkas" aria-hidden={buka || undefined}>
          <Hitungan jumlah={belumDibaca} />
          {belumDibaca > 0 && !buka && <span className="sr-only">{belumDibaca} pesan belum dibaca</span>}
        </span>
        <IkonSudutBawah className="menu-panah" />
      </button>
      <div id={idIsi} className="menu-lipat">
        <ul aria-label={nama} className="menu-anak" style={{ '--n': urut, '--dari-n': lama }}>
          {isi.map(([key, label]) => {
            const jumlah = key === 'chat' ? chat : 0;
            return (
              <li key={key}>
                <Link to={`/admin/${key}`} onClick={saatPilih} aria-current={aktif === key ? 'page' : undefined} className="menu-admin">
                  <span className="truncate">{label}</span>
                  <Hitungan jumlah={jumlah} className="ml-auto" />
                  {jumlah > 0 && <span className="sr-only">{jumlah} pesan belum dibaca</span>}
                </Link>
              </li>
            );
          })}
          {urut >= 0 && <li aria-hidden="true" className="menu-benang"><i /><b><IkonJarum /></b></li>}
        </ul>
      </div>
    </div>
  );
}

function MenuAdmin({ aktif, saatPilih }) {
  const nav = React.useRef(null);
  const [tutup, setTutup] = React.useState(bacaTutup);
  const chat = useKabarStore((s) => s.chatBelumDibaca);

  React.useLayoutEffect(() => {
    const el = nav.current;
    const tautan = el.querySelector('[aria-current]');
    if (!el.offsetParent) return undefined;
    const letak = () => Math.round(tautan.getBoundingClientRect().top - el.getBoundingClientRect().top);
    if (letakLama !== null && letakLama !== letak()) tautan.style.setProperty('--dari', `${letakLama - letak()}px`);
    // Dicatat saat halaman ditinggalkan, karena grup di atasnya bisa dilipat sementara itu.
    return () => {
      letakLama = letak();
      urutLama = Object.fromEntries(KELOMPOK.map(([id, , , isi]) => [id, isi.findIndex(([key]) => key === aktif)]).filter(([, n]) => n >= 0));
    };
  }, [aktif]);

  const lipat = (id) => {
    const baru = tutup.includes(id) ? tutup.filter((x) => x !== id) : [...tutup, id];
    setTutup(baru);
    try {
      localStorage.setItem(KUNCI_TUTUP, JSON.stringify(baru));
    } catch {
      // Tanpa penyimpanan, lipatan hanya berlaku sampai halaman berganti.
    }
  };

  return (
    <nav ref={nav} aria-label="Menu admin" className="relative space-y-1.5 pt-3">
      <Link to="/admin/dashboard" onClick={saatPilih} aria-current={aktif === 'dashboard' ? 'page' : undefined} className="menu-admin"><IkonDasbor fontSize="small" />Dashboard</Link>
      {KELOMPOK.map(([id, nama, Ikon, isi]) => (
        <GrupMenu key={id} id={id} nama={nama} Ikon={Ikon} isi={isi} aktif={aktif} buka={!tutup.includes(id)} chat={chat} onLipat={() => lipat(id)} saatPilih={saatPilih} />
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
      <div className="mt-auto pt-6 text-sm">
        <Link to="/" className="menu-admin">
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
