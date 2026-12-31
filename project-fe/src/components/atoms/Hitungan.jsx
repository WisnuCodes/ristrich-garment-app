export default function Hitungan({ jumlah, className = '' }) {
  if (!jumlah) return null;
  return (
    <span
      key={jumlah}
      aria-hidden="true"
      className={`hitungan grid h-5 min-w-5 place-items-center rounded-full bg-rose-700 px-1.5 text-[11px] font-bold leading-none text-white tabular-nums ${className}`}
    >
      {jumlah > 99 ? '99+' : jumlah}
    </span>
  );
}
