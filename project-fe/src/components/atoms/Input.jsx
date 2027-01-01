import { forwardRef, useId, useState } from 'react';
import { IkonLihat, IkonSembunyi } from './ikon';

export const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    startIcon,
    endIcon,
    className = '',
    id,
    type = 'text',
    required = false,
    ...props
  },
  ref
) {
  const idBawaan = useId();
  const inputId = id || idBawaan;
  const keterangan = (error || helperText) && `${inputId}-ket`;
  const [tampil, setTampil] = useState(false);
  const [kapital, setKapital] = useState(false);
  const sandi = type === 'password';
  const cekKapital = (e) => setKapital(Boolean(e.getModifierState?.('CapsLock')));

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-semibold text-slate-800 mb-1.5"
        >
          {label} {required && <span className="text-rose-700">*</span>}
        </label>
      )}
      <div className="relative rounded-lg">
        {startIcon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            {startIcon}
          </div>
        )}
        <input
          ref={ref}
          id={inputId}
          type={sandi && tampil ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={keterangan || undefined}
          required={required}
          className={`block w-full rounded-lg border text-sm transition-colors duration-150 py-2.5 px-3.5 bg-white min-h-11 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-offset-1 ${
            startIcon ? 'pl-10' : ''
          } ${sandi ? '!pr-12' : endIcon ? 'pr-10' : ''} ${
            error
              ? 'border-rose-400 text-rose-900 focus:border-rose-500 focus:ring-rose-200'
              : 'border-slate-400 text-slate-900 focus:border-slate-900 focus:ring-slate-300 hover:border-slate-600'
          } ${className}`}
          {...(sandi && { onKeyDown: cekKapital, onKeyUp: cekKapital, onBlur: () => setKapital(false) })}
          {...props}
        />
        {sandi && (
          <button type="button" onClick={() => setTampil(!tampil)} aria-pressed={tampil} aria-label="Tampilkan kata sandi"
            className="absolute inset-y-0 right-0 grid w-11 place-items-center rounded-lg text-slate-600 hover:text-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue-700">
            {tampil ? <IkonSembunyi fontSize="small" /> : <IkonLihat fontSize="small" />}
          </button>
        )}
        {endIcon && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400">
            {endIcon}
          </div>
        )}
      </div>
      {kapital && <p role="status" className="mt-1.5 text-[13px] font-medium text-amber-800">Caps Lock menyala.</p>}
      {error ? (
        <p id={keterangan} className="mt-1.5 text-[13px] text-rose-700 font-medium">{error}</p>
      ) : helperText ? (
        <p id={keterangan} className="mt-1.5 text-[13px] text-slate-600">{helperText}</p>
      ) : null}
    </div>
  );
});

export default Input;
