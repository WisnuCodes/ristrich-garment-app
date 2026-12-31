import Bintang from '../atoms/Bintang';

export default function RingkasanUlasan({ meta }) {
  return (
    <div className="mt-5 text-sm">
      <div className="flex items-center gap-3">
        <strong className="font-display text-4xl font-extrabold tracking-tight text-slate-950 tabular-nums">{meta.rata_rata.toLocaleString('id-ID', { minimumFractionDigits: 1 })}</strong>
        <div>
          <Bintang nilai={meta.rata_rata} ukuran={20} />
          <p className="text-slate-600">dari {meta.total.toLocaleString('id-ID')} ulasan</p>
        </div>
      </div>
      <dl className="mt-4 space-y-1.5">
        {meta.sebaran.map(({ nilai, jumlah }) => (
          <div key={nilai} className="grid grid-cols-[4.5rem_1fr_2rem] items-center gap-2">
            <dt className="text-slate-600">{nilai} bintang</dt>
            <dd aria-hidden="true" className="h-2 overflow-hidden rounded-sm bg-slate-200">
              <span className="block h-full bg-amber-500" style={{ width: `${(jumlah / meta.total) * 100}%` }} />
            </dd>
            <dd className="text-right tabular-nums text-slate-900">{jumlah}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
