import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import './auth.css';
import Inisial from '../atoms/Inisial';
import Kata from '../atoms/Kata';
import TautanMulus from '../atoms/TautanMulus';
import Busana, { Ukuran } from '../molecules/Busana';
import LabelJahit from '../molecules/LabelJahit';
import Tenunan from '../molecules/Tenunan';

const BAJU = { jenis: 'kemeja', warna: 'Khaki' };
const TAUTAN = 'font-semibold text-slate-950 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-950 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700';

/** Tautan antarhalaman akun. Panel fotonya bergeser ke sisi halaman tujuan. */
export function TautanAkun({ to, ...props }) {
  return (
    <TautanMulus to={to} className={TAUTAN} {...props}
      pasangan={() => [
        { nama: 'akun-panel', asal: document.querySelector('.auth-panel'), tujuan: `.auth-panel[data-halaman="${to.split('?')[0]}"]` },
        { nama: 'akun-merek', asal: document.querySelector('.auth-merek'), tujuan: '.auth-merek' },
      ]} />
  );
}

/** Lama label menyapa setelah berhasil, sebelum halaman berpindah. */
export const jedaSapa = () => new Promise((lanjut) => setTimeout(lanjut, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1300));

/**
 * Kerangka halaman masuk dan daftar. `label` adalah label kain yang ikut terisi selama formulir ditulis.
 * `baju` dikerjakan sejalan dengan isian: sketsa kapur, dipotong, dibordir, dijahit, lalu digantung saat `selesai`.
 * `gagal` berisi galat terakhir; labelnya tersentak sekali tiap kali isinya berganti.
 */
export default function AuthLayout({ children, title, subtitle, label, baju = BAJU, selesai = false, balik = false, bawah, gagal }) {
  const { pathname } = useLocation();
  const panel = useRef(null);
  const tahap = selesai ? 4 : Math.ceil(label.terjahit * 3);

  useEffect(() => {
    if (!gagal || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    panel.current.querySelector('.label-kain').animate(
      { transform: ['none', 'translateX(-14px) rotate(-1.5deg)', 'translateX(10px) rotate(1deg)', 'translateX(-5px)', 'none'] },
      { duration: 420, easing: 'ease-out' },
    );
  }, [gagal]);

  return (
    <div className="auth" data-balik={balik || undefined} style={{ '--jadi': label.terjahit }}>
      <main className="auth-isi">
        <Link to="/" className="auth-merek inline-flex min-h-11 items-center gap-3 self-start rounded-lg">
          <Inisial />
          <span>
            <span className="block font-display text-base font-bold leading-tight tracking-tight">Ristrich Garment</span>
            <span className="block text-[13px] leading-5 text-slate-600">Konveksi Cimahi</span>
          </span>
        </Link>
        <div className="auth-formulir">
          <h1 className="kata-muat font-display text-4xl font-bold leading-tight tracking-tight lg:text-5xl"><Kata>{title}</Kata></h1>
          {subtitle && <p className="mt-2 text-base leading-relaxed text-slate-600 [overflow-wrap:anywhere]">{subtitle}</p>}
          <div className="mt-6">{children}</div>
          {bawah && <p className="mt-6 text-sm text-slate-600">{bawah}</p>}
        </div>
      </main>
      <div ref={panel} className="auth-panel" data-halaman={pathname} data-selesai={selesai || undefined}>
        <Tenunan anyaman="drill" warna="#1e3a5f" className="auth-kain" />
        <span aria-hidden="true" className="auth-rel" />
        <div aria-hidden="true" className="auth-baju">
          <Busana {...baju} tahap={tahap} gantungan={selesai} viewBox="0 -12 410 470" className="h-full w-full"><Ukuran /></Busana>
        </div>
        <LabelJahit {...label} />
      </div>
    </div>
  );
}
