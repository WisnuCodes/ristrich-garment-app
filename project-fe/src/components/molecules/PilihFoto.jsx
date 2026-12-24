import { useEffect, useMemo, useRef } from 'react';
import AddPhotoAlternateOutlined from '@mui/icons-material/AddPhotoAlternateOutlined';
import Close from '@mui/icons-material/Close';
import { kecilkanFoto } from '../../utils/foto';

export default function PilihFoto({ label, foto, onChange, maks = 4, helperText, error }) {
  const input = useRef(null);
  const pratinjau = useMemo(() => foto.map((f) => URL.createObjectURL(f)), [foto]);
  useEffect(() => () => pratinjau.forEach((url) => URL.revokeObjectURL(url)), [pratinjau]);

  return (
    <fieldset>
      <legend className="mb-1.5 text-xs font-semibold text-slate-700">{label} <span className="text-rose-500">*</span></legend>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={async (e) => {
          const pilihan = [...e.target.files].slice(0, maks - foto.length);
          e.target.value = '';
          onChange([...foto, ...await Promise.all(pilihan.map(kecilkanFoto))]);
        }}
      />
      <ul className="flex flex-wrap gap-2">
        {pratinjau.map((url, i) => (
          <li key={url} className="relative h-20 w-20">
            <img src={url} alt={`Foto ${i + 1}`} className="h-full w-full rounded-lg border border-slate-300 object-cover" />
            <button
              type="button"
              aria-label={`Hapus foto ${i + 1}`}
              onClick={() => onChange(foto.filter((_, n) => n !== i))}
              className="absolute right-0 top-0 grid h-8 w-8 place-items-center rounded-bl-lg rounded-tr-lg bg-slate-950 text-white hover:bg-slate-700"
            >
              <Close sx={{ fontSize: 16 }} />
            </button>
          </li>
        ))}
        {foto.length < maks && (
          <li>
            <button type="button" onClick={() => input.current.click()} className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-500 text-xs font-semibold text-slate-700 hover:bg-slate-50">
              <AddPhotoAlternateOutlined fontSize="small" /> Tambah
            </button>
          </li>
        )}
      </ul>
      {error
        ? <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">{error}</p>
        : helperText && <p className="mt-1.5 text-xs text-slate-600">{helperText}</p>}
    </fieldset>
  );
}
