import { forwardRef, useId } from 'react';

export const Textarea = forwardRef(function Textarea(
  {
    label,
    error,
    helperText,
    className = '',
    id,
    rows = 4,
    required = false,
    ...props
  },
  ref
) {
  const idBawaan = useId();
  const textareaId = id || idBawaan;
  const keterangan = (error || helperText) && `${textareaId}-ket`;

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={textareaId}
          className="block text-sm font-semibold text-slate-800 mb-1.5"
        >
          {label} {required && <span className="text-rose-700">*</span>}
        </label>
      )}
      <div className="relative rounded-lg">
        <textarea
          ref={ref}
          id={textareaId}
          rows={rows}
          aria-invalid={error ? true : undefined}
          aria-describedby={keterangan || undefined}
          required={required}
          className={`block w-full rounded-lg border text-sm transition-colors duration-150 py-2.5 px-3.5 bg-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-offset-1 resize-y ${
            error
              ? 'border-rose-400 text-rose-900 focus:border-rose-500 focus:ring-rose-200'
              : 'border-slate-400 text-slate-900 focus:border-slate-900 focus:ring-slate-300 hover:border-slate-600'
          } ${className}`}
          {...props}
        />
      </div>
      {error ? (
        <p id={keterangan} className="mt-1.5 text-[13px] text-rose-700 font-medium">{error}</p>
      ) : helperText ? (
        <p id={keterangan} className="mt-1.5 text-[13px] text-slate-600">{helperText}</p>
      ) : null}
    </div>
  );
});

export default Textarea;
