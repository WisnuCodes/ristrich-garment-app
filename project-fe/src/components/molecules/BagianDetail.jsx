import { useId } from 'react';

/** Satu bagian di detail pesanan: judul di kiri, isi di kanan. Di HP keduanya bertumpuk. */
export default function BagianDetail({ judul, kanan, children }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="grid gap-3 border-t border-slate-200 py-5 first:border-t-0 sm:grid-cols-[120px_minmax(0,1fr)] sm:gap-6">
      <div className="flex items-start justify-between gap-3 sm:block">
        <h3 id={id} className="text-sm font-bold leading-6 text-slate-900">{judul}</h3>
        {kanan}
      </div>
      <div className="min-w-0 text-sm leading-6 text-slate-700">{children}</div>
    </section>
  );
}

/** Baris `[label, nilai, catatan]`. `angka` meratakan nilai ke kanan. Baris kosong dilewati. */
export function DaftarRincian({ baris, angka = false }) {
  return (
    <dl className="space-y-2">
      {baris.filter((b) => b && b[1]).map(([label, nilai, catatan]) => (
        <div key={label} className={angka ? 'flex justify-between gap-4' : 'grid grid-cols-[108px_minmax(0,1fr)] gap-3 sm:grid-cols-[132px_minmax(0,1fr)]'}>
          <dt className="text-slate-600">{label}</dt>
          <dd className={`min-w-0 font-semibold text-slate-900 tabular-nums [overflow-wrap:anywhere] ${angka ? 'text-right' : ''}`}>
            {nilai}
            {catatan && <span className="block text-[13px] font-normal leading-5 text-slate-600">{catatan}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
