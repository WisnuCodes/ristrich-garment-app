import AdminButton from '../atoms/AdminButton';

export default function PindahHalaman({ label, page, last, disabled, onPage }) {
  if (last <= 1) return null;
  return (
    <nav aria-label={label} className="mt-4 flex flex-wrap items-center justify-end gap-3 text-sm">
      <AdminButton disabled={disabled || page <= 1} onClick={() => onPage(page - 1)}>Sebelumnya</AdminButton>
      <span className="tabular-nums">{page} / {last}</span>
      <AdminButton disabled={disabled || page >= last} onClick={() => onPage(page + 1)}>Berikutnya</AdminButton>
    </nav>
  );
}
