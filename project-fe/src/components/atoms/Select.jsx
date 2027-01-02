import { forwardRef, useId } from 'react';

export const Select = forwardRef(function Select(
  {
    label,
    options = [],
    error,
    helperText,
    className = '',
    id,
    placeholder = 'Pilih salah satu...',
    required = false,
    ...props
  },
  ref
) {
  const idBawaan = useId();
  const selectId = id || idBawaan;
  const keterangan = (error || helperText) && `${selectId}-ket`;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-sm font-semibold text-slate-800 mb-1.5"
        >
          {label} {required && <span className="text-rose-700">*</span>}
        </label>
      )}
      <div className="relative rounded-lg">
        <select
          ref={ref}
          id={selectId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={keterangan || undefined}
          className={`pilih-turun block w-full rounded-lg border min-h-11 text-sm transition-colors duration-150 py-2.5 pl-3.5 bg-white focus:outline-none focus:ring-2 focus:ring-offset-1 ${
            error
              ? 'border-rose-400 text-rose-900 focus:border-rose-500 focus:ring-rose-200'
              : 'border-slate-400 text-slate-900 focus:border-slate-900 focus:ring-slate-300 hover:border-slate-600'
          } ${className}`}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((opt) => {
            const val = typeof opt === 'object' ? opt.value : opt;
            const text = typeof opt === 'object' ? opt.label : opt;
            return (
              <option key={val} value={val}>
                {text}
              </option>
            );
          })}
        </select>
      </div>
      {error ? (
        <p id={keterangan} className="mt-1.5 text-[13px] text-rose-700 font-medium">{error}</p>
      ) : helperText ? (
        <p id={keterangan} className="mt-1.5 text-[13px] text-slate-600">{helperText}</p>
      ) : null}
    </div>
  );
});

export default Select;
