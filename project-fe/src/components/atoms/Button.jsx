import React, { Children, useEffect, useState } from 'react';
import { IkonCek } from './ikon';

/** Tampilannya ada di kelas `.tombol` (index.css), yang juga bisa dipasang langsung di <Link>. */
export function Button({
  as,
  component,
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  berhasil = false,
  maju,
  className = '',
  ...props
}) {
  const Elemen = as || component || 'button';
  // Tautan utama membawa kotak panah. Tulisannya disalin ke lapisan kedua supaya warnanya berganti tepat di garis lapisan itu.
  const teks = Children.toArray(children);
  const berpanah = (maju ?? (Elemen !== 'button' && ['primary', 'accent'].includes(variant))) && teks.every((t) => typeof t === 'string');
  const [tersimpan, setTersimpan] = useState(false);

  useEffect(() => {
    setTersimpan(Boolean(berhasil));
    if (!berhasil) return undefined;
    const waktu = setTimeout(() => setTersimpan(false), 2200);
    return () => clearTimeout(waktu);
  }, [berhasil]);

  return (
    <Elemen
      {...props}
      {...(Elemen === 'button' && { type, disabled: disabled || loading })}
      aria-busy={loading || undefined}
      data-teks={berpanah ? teks.join('') : undefined}
      className={`tombol tombol-${variant} tombol-${size} ${berpanah ? 'tombol-maju' : ''} ${className}`}
    >
      {/* Tulisan asli tetap mengisi tempat supaya lebar tombol tidak melompat. */}
      <span className={`tombol-isi ${loading || tersimpan ? 'invisible' : ''}`}>{children}</span>
      {loading && (
        <span className="tombol-tindih">
          <svg aria-hidden="true" viewBox="0 0 36 6" className="w-9" fill="none">
            <path className="tombol-jahit" d="M1 3H35" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="6 5" />
          </svg>
          <span className="sr-only">Sedang diproses</span>
        </span>
      )}
      {tersimpan && !loading && (
        <span className="tombol-tindih">
          <IkonCek className="tombol-cek" aria-hidden="true" />
          <span className="sr-only">Berhasil</span>
        </span>
      )}
    </Elemen>
  );
}

export default Button;
