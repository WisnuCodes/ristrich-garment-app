import { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import Close from '@mui/icons-material/Close';
import api from '../../services/api';

/** Foto di penyimpanan privat butuh token, jadi diambil lewat API dan bukan <img src>. */
export default function FotoPribadi({ url, alt, className = 'h-40 w-40' }) {
  const [src, setSrc] = useState(null);
  const [gagal, setGagal] = useState(false);
  const [besar, setBesar] = useState(false);

  useEffect(() => {
    let aktif = true;
    let href;
    api.get(url, { responseType: 'blob' })
      .then((blob) => {
        if (!aktif) return;
        href = URL.createObjectURL(blob);
        setSrc(href);
      })
      .catch(() => aktif && setGagal(true));
    return () => {
      aktif = false;
      if (href) URL.revokeObjectURL(href);
    };
  }, [url]);

  if (!src) {
    return (
      <div className={`grid place-items-center rounded-lg bg-slate-200 p-2 text-center text-xs text-slate-700 ${className}`}>
        {gagal ? 'Foto gagal dimuat' : 'Memuat foto...'}
      </div>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setBesar(true)} aria-label={`Perbesar ${alt}`} className={`block overflow-hidden rounded-lg ${className}`}>
        <img src={src} alt={alt} className="h-full w-full object-cover" />
      </button>
      <Dialog open={besar} onClose={() => setBesar(false)} maxWidth={false} aria-label={alt} PaperProps={{ sx: { borderRadius: '12px', m: 1.5, position: 'relative' } }}>
        <img src={src} alt={alt} className="block max-h-[88dvh] max-w-full object-contain" />
        <button type="button" aria-label="Tutup foto" onClick={() => setBesar(false)} className="absolute right-2 top-2 grid h-11 w-11 place-items-center rounded-lg bg-white text-slate-900 hover:bg-slate-100">
          <Close />
        </button>
      </Dialog>
    </>
  );
}
