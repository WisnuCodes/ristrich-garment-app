import { useEffect, useState } from 'react';
import { IkonFotoTambah } from '../atoms/ikon';

/** Pilih satu foto. Foto yang baru dipilih langsung terlihat, sebelum disimpan. */
export default function PilihFoto({ id, label, ket, error, sekarang, berkas, onPilih, required, utuh, children }) {
  const [pratinjau, setPratinjau] = useState(null);

  useEffect(() => {
    const url = berkas && URL.createObjectURL(berkas);
    setPratinjau(url);
    return () => url && URL.revokeObjectURL(url);
  }, [berkas]);

  const tampil = pratinjau || sekarang;
  return (
    <div className="pilih-foto">
      <div className="pilih-foto-bingkai">
        {tampil
          ? <img key={tampil} src={tampil} alt={pratinjau ? 'Foto yang baru dipilih' : 'Foto yang dipakai sekarang'} className={utuh ? 'object-contain' : 'object-cover'} />
          : <IkonFotoTambah aria-hidden="true" sx={{ fontSize: 32 }} />}
      </div>
      <div className="min-w-0">
        <label htmlFor={id} className="block text-sm font-semibold text-slate-800">{label} {required && <span className="text-rose-700">*</span>}</label>
        <p id={`${id}-ket`} className={`mb-2 mt-0.5 text-[13px] leading-5 ${error ? 'font-medium text-rose-700' : 'text-slate-600'}`}>{error || ket}</p>
        <input id={id} type="file" accept="image/*" required={required} aria-describedby={`${id}-ket`} aria-invalid={error ? true : undefined}
          onChange={(e) => onPilih(e.target.files[0] || null)}
          className="w-full text-sm text-slate-700 file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:text-sm file:font-semibold file:text-slate-800 hover:file:bg-slate-200" />
        {children}
      </div>
    </div>
  );
}
