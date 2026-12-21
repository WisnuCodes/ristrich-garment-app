import React, { useId } from 'react';
import { FABRIC_COLORS } from '../../constants/orderOptions';

function isLight(hex) {
  const h = hex.replace('#', '');
  const r = parseInt(h.substring(0, 2), 16);
  const g = parseInt(h.substring(2, 4), 16);
  const b = parseInt(h.substring(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 186;
}

/**
 * Pemilih warna kain. `value` berbentuk { name, hex } atau null.
 * Warna di luar palet dipilih lewat input color bawaan browser dan bisa diberi nama sendiri.
 */
export function ColorPicker({ label, value, onChange, required = false, optional = false, error, onClear }) {
  const groupId = useId();
  const isCustom = value && !FABRIC_COLORS.some((c) => c.hex === value.hex);

  return (
    <fieldset className="min-w-0">
      <legend className="block text-sm font-semibold text-slate-900 mb-2">
        {label} {required && <span className="text-rose-600" aria-hidden="true">*</span>}
        {optional && <span className="font-normal text-slate-500">(opsional)</span>}
      </legend>

      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
        {FABRIC_COLORS.map((c) => {
          const selected = value?.hex === c.hex;
          return (
            <label
              key={c.hex}
              title={c.name}
              className={`relative w-11 h-11 rounded-md cursor-pointer border transition-shadow has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-slate-900 ${
                selected ? 'ring-2 ring-offset-2 ring-slate-900 border-transparent' : 'border-slate-300 hover:border-slate-500'
              }`}
              style={{ backgroundColor: c.hex }}
            >
              <input
                type="radio"
                name={groupId}
                value={c.hex}
                checked={selected}
                onChange={() => onChange({ name: c.name, hex: c.hex })}
                className="sr-only"
                aria-label={c.name}
              />
              {selected && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  className={`absolute inset-0 m-auto w-4 h-4 ${isLight(c.hex) ? 'text-slate-900' : 'text-white'}`}
                >
                  <path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" strokeWidth="2" />
                </svg>
              )}
            </label>
          );
        })}

        <label
          className={`relative h-11 px-3 rounded-md cursor-pointer border inline-flex items-center gap-2 text-xs font-semibold text-slate-700 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-slate-900 ${
            isCustom ? 'ring-2 ring-offset-2 ring-slate-900 border-transparent bg-white' : 'border-slate-300 bg-white hover:border-slate-500'
          }`}
        >
          <span
            aria-hidden="true"
            className="w-5 h-5 rounded border border-slate-300"
            style={{ backgroundColor: isCustom ? value.hex : '#ffffff' }}
          />
          Warna lain
          <input
            type="color"
            value={isCustom ? value.hex : '#1F2A44'}
            onChange={(e) => {
              const hex = e.target.value.toUpperCase();
              onChange({ name: isCustom && value.name !== value.hex ? value.name : hex, hex });
            }}
            className="absolute inset-0 opacity-0 cursor-pointer"
            aria-label={`${label}: pilih warna lain`}
          />
        </label>
      </div>

      <div className="mt-3 flex items-center gap-3 min-h-[40px]">
        {value ? (
          <>
            <span
              aria-hidden="true"
              className="w-8 h-8 rounded-md border border-slate-300 shrink-0"
              style={{ backgroundColor: value.hex }}
            />
            {isCustom ? (
              <input
                type="text"
                value={value.name === value.hex ? '' : value.name}
                onChange={(e) => onChange({ name: e.target.value || value.hex, hex: value.hex })}
                placeholder="Beri nama warna, misal Biru Polri"
                maxLength={40}
                aria-label="Nama warna lain"
                className="flex-1 min-w-0 rounded-lg border border-slate-300 text-sm py-2 px-3 focus:outline-none focus:ring-2 focus:ring-slate-200 focus:border-slate-800"
              />
            ) : (
              <span className="text-sm font-semibold text-slate-900">{value.name}</span>
            )}
            <span className="text-xs text-slate-500 tabular-nums shrink-0">{value.hex}</span>
            {optional && onClear && (
              <button
                type="button"
                onClick={onClear}
                className="text-xs font-semibold text-slate-600 underline underline-offset-2 hover:text-slate-900 shrink-0 min-h-[40px] px-1"
              >
                Hapus
              </button>
            )}
          </>
        ) : (
          <span className="text-xs text-slate-500">
            {optional ? 'Tidak ada warna kombinasi.' : 'Belum ada warna dipilih.'}
          </span>
        )}
      </div>

      {error && <p className="mt-1.5 text-xs text-rose-700 font-medium">{error}</p>}
    </fieldset>
  );
}

export default ColorPicker;
