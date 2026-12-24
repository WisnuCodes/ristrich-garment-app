import Autorenew from '@mui/icons-material/Autorenew';
import Check from '@mui/icons-material/Check';
import Close from '@mui/icons-material/Close';
import Schedule from '@mui/icons-material/Schedule';

const GAYA = {
  default: ['bg-slate-100 text-slate-800'],
  warning: ['bg-amber-100 text-amber-900', Schedule],
  primary: ['bg-sky-100 text-sky-900', Autorenew],
  success: ['bg-emerald-100 text-emerald-900', Check],
  danger: ['bg-rose-100 text-rose-900', Close],
};

/** Label status. Ikon mengikuti arti warnanya supaya status tetap terbaca tanpa warna. */
export default function Badge({ children, variant = 'default', ikon, className = '' }) {
  const [warna, ikonBawaan] = GAYA[variant] || GAYA.default;
  const Ikon = ikon || ikonBawaan;
  return (
    <span className={`inline-flex min-h-6 items-center gap-1 whitespace-nowrap rounded-md px-2 text-xs font-semibold leading-none ${warna} ${className}`}>
      {Ikon && <Ikon aria-hidden="true" sx={{ fontSize: 14 }} />}
      {children}
    </span>
  );
}
