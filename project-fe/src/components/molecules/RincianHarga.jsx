import { formatRupiah } from '../../constants/orderOptions';

export default function RincianHarga({ baris }) {
  return (
    <dl className="mt-3 space-y-2">
      {baris.map((r) => (
        <div key={r.label} className="spek-muncul flex items-baseline gap-2">
          <dt className="min-w-0">{r.label}</dt>
          <span aria-hidden="true" className="nota-titik" />
          <dd className={`shrink-0 font-bold tabular-nums ${r.nilai < 0 ? 'text-emerald-800' : 'text-slate-950'}`}>{formatRupiah(r.nilai)}</dd>
        </div>
      ))}
    </dl>
  );
}
