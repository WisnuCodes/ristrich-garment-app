import React, { useState } from 'react';
import { IkonCari, IkonTutup } from '../atoms/ikon';
import Button from '../atoms/Button';

export function SearchResiInput({
  onSearch,
  defaultValue = '',
  loading = false,
  placeholder = 'Contoh: RG-2026-8812',
  besar = false,
  banner = false,
  inputId,
  label = 'Nomor resi',
}) {
  const [resi, setResi] = useState(defaultValue);

  const [message, setMessage] = useState('');
  const input = React.useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!resi.trim()) {
      setMessage('Masukkan nomor resi terlebih dahulu.');
      input.current.focus();
      return;
    }
    onSearch(resi.trim());
  };

  return (
    <form onSubmit={handleSubmit} className="w-full min-w-0" role="search">
      <div className={banner ? 'flex flex-col sm:flex-row gap-3' : ''}>
        <div
          className={banner ? 'min-w-0 sm:flex-1 flex items-center bg-white rounded-lg h-[3.25rem] focus-within:ring-2 focus-within:ring-amber-400 focus-within:ring-offset-2 focus-within:ring-offset-slate-900' : `relative flex items-center rounded-xl p-1.5 transition-colors bg-white focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-slate-950`}
        >
          <div className="pl-3 pr-2 text-slate-500 max-[380px]:w-2 max-[380px]:overflow-hidden max-[380px]:px-0" aria-hidden="true">
            <IkonCari sx={{ fontSize: 18 }} />
          </div>
          <input
            ref={input}
            id={inputId}
            aria-invalid={!!message}
            aria-describedby={message ? inputId + '-error' : undefined}
            type="text"
            value={resi}
            onChange={(e) => { setMessage(''); setResi(e.target.value.toUpperCase()); }}
            placeholder={placeholder}
            aria-label={inputId ? undefined : label}
            autoComplete="off"
            spellCheck={false}
            className={`w-full min-w-0 bg-transparent ${besar ? 'text-base max-[380px]:text-sm sm:text-lg' : 'text-sm'} font-semibold focus:outline-none py-2 tabular-nums text-slate-900 placeholder:text-slate-500 placeholder:font-normal`}
          />
          {resi && (
            <button
              type="button"
              onClick={() => { setResi(''); input.current.focus(); }}
              aria-label="Hapus nomor resi"
              className={`shrink-0 w-11 h-11 flex items-center justify-center rounded-lg cursor-pointer transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-600 text-slate-600 hover:text-slate-950 hover:bg-slate-100`}
            >
              <IkonTutup sx={{ fontSize: 16 }} />
            </button>
          )}
          {!banner && <Button
            type="submit"
            variant="primary"
            size={besar ? 'lg' : 'md'}
            loading={loading}
          >
            Lacak resi
          </Button>}
        </div>
        {banner && (
          <button type="submit" disabled={loading} className="tombol tombol-accent tombol-lg">
            Lacak resi
          </button>
        )}
      </div>
      {message && <p role="alert" id={inputId + '-error'} className={`mt-2 text-sm font-semibold ${banner ? 'text-amber-200' : 'text-slate-950'}`}>{message}</p>}
    </form>
  );
}

export default SearchResiInput;
