import CircularProgress from '@mui/material/CircularProgress';
import Check from '@mui/icons-material/Check';

const styles = {
  primary: 'bg-amber-500 text-slate-950 hover:bg-amber-400 active:bg-amber-600',
  secondary: 'bg-white text-slate-800 border border-slate-500 hover:bg-slate-100 active:bg-slate-200',
  danger: 'text-rose-800 bg-rose-50 hover:bg-rose-100 active:bg-rose-200',
  subtle: 'text-slate-700 bg-slate-100 hover:bg-slate-200 active:bg-slate-300',
  link: 'text-slate-700 hover:text-slate-950 hover:underline underline-offset-4',
};

export default function AdminButton({
  as: Element = 'button', type = 'button', variant = 'secondary', compact = false,
  loading = false, disabled = false, children, ...props
}) {
  const iconOnly = Boolean(props['aria-label']);
  const size = compact ? 'min-h-11 md:min-h-9 text-[13px]' : 'min-h-11 text-sm';
  const padding = iconOnly ? 'w-11 md:w-9' : compact ? 'px-3' : 'px-4';

  return (
    <Element
      {...props}
      {...(Element === 'button' && { type, disabled: disabled || loading })}
      aria-busy={loading || undefined}
      className={`admin-action inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-semibold leading-tight transition-colors disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${size} ${padding} ${styles[variant]}`}
    >
      {loading ? <><CircularProgress size={16} color="inherit" /> Menyimpan...</> : (
        <>{type === 'submit' && <Check />}{children}</>
      )}
    </Element>
  );
}
