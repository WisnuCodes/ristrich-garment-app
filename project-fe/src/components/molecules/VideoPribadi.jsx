import { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import Close from '@mui/icons-material/Close';
import PlayArrow from '@mui/icons-material/PlayArrow';
import Spinner from '../atoms/Spinner';
import api from '../../services/api';

function Pemutar({ url, onClose }) {
  const [src, setSrc] = useState(null);
  const [galat, setGalat] = useState(null);

  useEffect(() => {
    let aktif = true;
    let href;
    api.get(url, { responseType: 'blob', timeout: 300000 })
      .then((blob) => {
        if (!aktif) return;
        href = URL.createObjectURL(blob);
        setSrc(href);
      })
      .catch(() => aktif && setGalat('Video gagal dimuat. Tutup, lalu coba lagi.'));
    return () => {
      aktif = false;
      if (href) URL.revokeObjectURL(href);
    };
  }, [url]);

  return (
    <Dialog open onClose={onClose} maxWidth={false} aria-label="Video bukti" PaperProps={{ sx: { borderRadius: '12px', m: 1.5, overflow: 'hidden', width: 'min(100%, 720px)' } }}>
      <div className="flex items-center justify-between border-b border-slate-200 py-1 pl-4 pr-1">
        <h2 className="text-sm font-bold text-slate-900">Video bukti</h2>
        <button type="button" aria-label="Tutup video" onClick={onClose} className="grid h-11 w-11 place-items-center rounded-lg hover:bg-slate-100"><Close /></button>
      </div>
      {src && !galat && <video src={src} controls autoPlay playsInline onError={() => setGalat('Browser ini tidak bisa memutar format videonya.')} className="max-h-[72dvh] w-full bg-slate-950" />}
      {!src && !galat && <div className="grid h-60 place-items-center"><Spinner size={24} label="Memuat video..." /></div>}
      {galat && (
        <div role="alert" className="p-6 text-center text-sm text-slate-700">
          {galat}
          {src && <a href={src} download="video-klaim" className="mx-auto mt-2 flex min-h-11 w-fit items-center font-semibold text-slate-900 underline underline-offset-4">Unduh video</a>}
        </div>
      )}
    </Dialog>
  );
}

/** Video di penyimpanan privat. Baru diambil saat dibuka karena ukurannya besar. */
export default function VideoPribadi({ url, className = 'h-20 w-20' }) {
  const [buka, setBuka] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setBuka(true)} className={`flex flex-col items-center justify-center gap-0.5 rounded-lg bg-slate-900 text-xs font-semibold text-white hover:bg-slate-700 ${className}`}>
        <PlayArrow className="text-amber-400" /> Putar video
      </button>
      {buka && <Pemutar url={url} onClose={() => setBuka(false)} />}
    </>
  );
}
