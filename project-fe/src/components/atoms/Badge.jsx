import Check from '@mui/icons-material/Check';
import Close from '@mui/icons-material/Close';
import Schedule from '@mui/icons-material/Schedule';

const TANDA = {
  default: ['bg-slate-200 text-slate-700'],
  warning: ['bg-amber-500 text-slate-950', Schedule],
  primary: ['border border-slate-900 bg-white text-slate-900', Check],
  success: ['bg-slate-950 text-amber-400', Check],
  danger: ['bg-rose-800 text-white', Close],
};

/** Status: tanda kotak seperti logo RG, lalu tulisannya. `tahap` mengganti ikon dengan nomor tahap produksi. */
export default function Badge({ children, variant = 'default', ikon, tahap, className = '' }) {
  const [warna, ikonBawaan] = TANDA[variant] || TANDA.default;
  const Ikon = ikon || ikonBawaan;
  return (
    <span className={`inline-flex items-center gap-2 text-[13px] font-semibold leading-5 ${variant === 'danger' ? 'text-rose-800' : 'text-slate-900'} ${className}`}>
      <span aria-hidden="true" className={`grid h-5 w-5 shrink-0 place-items-center rounded text-xs font-bold leading-none tabular-nums ${warna}`}>
        {tahap || (Ikon && <Ikon sx={{ fontSize: 14 }} />)}
      </span>
      {children}
    </span>
  );
}
