import React, { useState } from 'react';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import Button from '../atoms/Button';

export function SearchResiInput({
  onSearch,
  defaultValue = '',
  loading = false,
  placeholder = 'Contoh: RG-2026-8812',
  dark = false,
  banner = false,
  inputId,
  label = 'Nomor resi',
}) {
  const [resi, setResi] = useState(defaultValue);

  const [message, setMessage] = useState('');
  const input = React.useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (banner && !resi.trim()) {
      setMessage('Masukkan nomor resi terlebih dahulu.');
      input.current.focus();
      return;
    }
    if (resi.trim()) {
      onSearch(resi.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full min-w-0" role="search">
      <div className={banner ? 'flex flex-col sm:flex-row gap-3' : ''}>
        <div
          className={banner ? 'min-w-0 sm:flex-1 flex items-center bg-white rounded-lg h-12 focus-within:ring-2 focus-within:ring-amber-400 focus-within:ring-offset-2 focus-within:ring-offset-slate-900' : `relative flex items-center rounded-xl p-1.5 transition-colors ${
            dark
              ? 'bg-slate-950/90 border border-slate-700/80 focus-within:border-amber-400'
              : 'bg-white border border-slate-300 focus-within:border-slate-800'
          }`}
        >
          <div className="pl-3 pr-2 text-slate-500" aria-hidden="true">
            <SearchIcon sx={{ fontSize: 18 }} />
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
            className={`w-full min-w-0 bg-transparent text-sm font-semibold focus:outline-none py-2 tabular-nums ${
              dark
                ? 'text-white placeholder:text-slate-500'
                : 'text-slate-900 placeholder:text-slate-500 placeholder:font-normal'
            }`}
          />
          {resi && (
            <button
              type="button"
              onClick={() => { setResi(''); input.current.focus(); }}
              aria-label="Hapus nomor resi"
              className={`shrink-0 w-11 h-11 flex items-center justify-center rounded-lg cursor-pointer transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-600 ${
                dark ? 'text-slate-400 hover:text-white' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              <CloseIcon sx={{ fontSize: 16 }} />
            </button>
          )}
          {!banner && <Button
            type="submit"
            variant={dark ? 'accent' : 'primary'}
            size="md"
            loading={loading}
            className="shrink-0 rounded-lg px-4 min-h-[44px] font-bold"
          >
            Lacak Resi
          </Button>}
        </div>
        {banner && (
          <button type="submit" disabled={loading} className="shrink-0 min-h-12 rounded-lg px-5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-white">
            Lacak resi
          </button>
        )}
      </div>
      {message && <p role="alert" id={inputId + '-error'} className="mt-2 text-sm text-amber-200">{message}</p>}
    </form>
  );
}

export default SearchResiInput;
