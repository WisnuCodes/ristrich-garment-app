import Star from '@mui/icons-material/Star';
import StarBorder from '@mui/icons-material/StarBorder';

const NILAI = [1, 2, 3, 4, 5];
const ARTI = ['', 'Buruk', 'Kurang', 'Cukup', 'Baik', 'Sangat baik'];

export default function Bintang({ nilai, ukuran = 18 }) {
  return (
    <span role="img" aria-label={`${nilai.toLocaleString('id-ID')} dari 5 bintang`} className="inline-flex text-amber-600">
      {NILAI.map((n) => (n <= Math.round(nilai)
        ? <Star key={n} sx={{ fontSize: ukuran }} />
        : <StarBorder key={n} sx={{ fontSize: ukuran }} className="text-slate-400" />))}
    </span>
  );
}

export function PilihBintang({ nilai, onChange, error }) {
  return (
    <fieldset>
      <legend className="mb-1 text-xs font-semibold text-slate-700">Nilai <span className="text-rose-500">*</span></legend>
      <div className="flex flex-wrap items-center">
        {NILAI.map((n) => (
          <label key={n} className="grid h-11 w-11 cursor-pointer place-items-center rounded-lg text-amber-600 hover:bg-slate-100 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-slate-900">
            <input type="radio" name="nilai" value={n} checked={nilai === n} onChange={() => onChange(n)} className="sr-only" aria-label={`${n} bintang, ${ARTI[n]}`} />
            {n <= nilai ? <Star sx={{ fontSize: 30 }} /> : <StarBorder sx={{ fontSize: 30 }} className="text-slate-500" />}
          </label>
        ))}
        <span className="ml-2 text-sm font-semibold text-slate-700">{ARTI[nilai]}</span>
      </div>
      {error && <p role="alert" className="text-xs font-medium text-rose-600">{error}</p>}
    </fieldset>
  );
}
