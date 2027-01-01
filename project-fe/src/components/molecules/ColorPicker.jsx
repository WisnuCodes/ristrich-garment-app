import { useId } from 'react';
import { FABRIC_COLORS } from '../../constants/orderOptions';
import { warnaJahitan } from './AdeganLacak';
import Tenunan, { anyamanKain } from './Tenunan';

/**
 * Pemilih warna kain. `value` berbentuk { name, hex } atau null.
 * Warna di luar palet dipilih lewat input color bawaan browser dan bisa diberi nama sendiri.
 */
export function ColorPicker({ label, bahan, value, onChange, required = false, error }) {
  const groupId = useId();
  const isCustom = value && !FABRIC_COLORS.some((c) => c.hex === value.hex);

  return (
    <fieldset>
      <legend className="text-base font-semibold text-slate-950">
        {label}{required && <span className="text-rose-700" aria-hidden="true"> *</span>}
      </legend>

      <div className="mt-3 grid grid-cols-4 gap-x-2 gap-y-3 sm:grid-cols-8">
        {FABRIC_COLORS.map((c) => (
          <label key={c.hex} className="warna-kain" style={{ '--warna': c.hex, '--benang': warnaJahitan(c.hex) }}>
            <input type="radio" name={groupId} value={c.hex} checked={value?.hex === c.hex} onChange={() => onChange({ name: c.name, hex: c.hex })} className="sr-only" />
            <span className="warna-kain-lembar"><Tenunan anyaman={anyamanKain(bahan)} /></span>
            {c.name}
          </label>
        ))}
        <label className="warna-kain" data-pilih={isCustom || undefined} style={{ '--warna': isCustom ? value.hex : '#fff', '--benang': isCustom ? warnaJahitan(value.hex) : '#475569' }}>
          <input
            type="color"
            value={isCustom ? value.hex : '#1F2A44'}
            onChange={(e) => {
              const hex = e.target.value.toUpperCase();
              onChange({ name: isCustom && value.name !== value.hex ? value.name : hex, hex });
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label={`${label}: pilih warna lain`}
          />
          <span className="warna-kain-lembar" />
          Warna lain
        </label>
      </div>

      {isCustom && (
        <label className="spek-muncul mt-4 block max-w-sm text-sm font-semibold text-slate-800">
          Nama warna <span className="font-normal tabular-nums">{value.hex}</span>
          <input
            type="text"
            value={value.name === value.hex ? '' : value.name}
            onChange={(e) => onChange({ name: e.target.value || value.hex, hex: value.hex })}
            placeholder="Misal Biru Polri"
            maxLength={40}
            className="pesan-input mt-1.5"
          />
        </label>
      )}

      {error && <p role="alert" className="mt-3 text-sm font-semibold text-rose-700">{error}</p>}
    </fieldset>
  );
}

export default ColorPicker;
