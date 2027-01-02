import Logo from './Logo';

const UKURAN = { kecil: 'h-7 w-7 rounded-md text-[11px]', sedang: 'h-10 w-10 rounded-lg text-sm' };

/** Tanda pengirim: huruf awal nama pelanggan, atau logo tanpa `nama`. */
export default function Inisial({ nama, ukuran = 'sedang', className = '' }) {
  const huruf = nama?.trim().split(/\s+/).slice(0, 2).map((kata) => [...kata][0]).join('').toUpperCase();
  if (!huruf) return <Logo className={`${ukuran === 'kecil' ? 'h-7 w-7' : 'h-10 w-10'} ${className}`} />;
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center font-bold bg-slate-200 text-slate-800 ${UKURAN[ukuran]} ${className}`}
    >
      {huruf}
    </span>
  );
}
