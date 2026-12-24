const UKURAN = { kecil: 'h-7 w-7 rounded-md text-[11px]', sedang: 'h-10 w-10 rounded-lg text-sm' };

/** Tanda pengirim: huruf awal nama pelanggan, atau tanda RG tanpa `nama`. */
export default function Inisial({ nama, ukuran = 'sedang', className = '' }) {
  const huruf = nama?.trim().split(/\s+/).slice(0, 2).map((kata) => [...kata][0]).join('').toUpperCase();
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center font-bold ${huruf ? 'bg-slate-200 text-slate-800' : 'bg-slate-950 text-amber-400'} ${UKURAN[ukuran]} ${className}`}
    >
      {huruf || 'RG'}
    </span>
  );
}
