import { Link, useLocation } from 'react-router-dom';
import Inisial from '../atoms/Inisial';
import Kata from '../atoms/Kata';
import TautanMulus from '../atoms/TautanMulus';
import LabelJahit from '../molecules/LabelJahit';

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

/** Kerangka halaman masuk dan daftar. `label` adalah label kain yang ikut terisi selama formulir ditulis. */
export default function AuthLayout({ children, title, subtitle, label, foto = '/foto/jahitan.webp', balik = false, bawah }) {
  const { pathname } = useLocation();
  return (
    <div className="auth" data-balik={balik || undefined}>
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
      <div className="auth-panel" data-halaman={pathname}>
        <img src={foto} alt="" className="absolute inset-0 h-full w-full object-cover" />
        <LabelJahit {...label} />
      </div>
    </div>
  );
}
