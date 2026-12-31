import { useEffect, useRef, useState } from 'react';
import { IkonSudutKanan, IkonSudutKiri } from '../atoms/ikon';

/** Garis geser antara gambar desain dan foto hasil jadi. Bisa diseret, disentuh, atau memakai tombol panah. */
export default function BandingDesain({ desain, hasil, judul }) {
  const bingkai = useRef(null);
  const [posisi, setPosisi] = useState(92);
  const [halus, setHalus] = useState(true);

  // Geseran pertama saat terlihat menunjukkan bahwa garisnya bisa digerakkan.
  useEffect(() => {
    const amati = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setPosisi(50);
      amati.disconnect();
    }, { threshold: 0.6 });
    amati.observe(bingkai.current);
    return () => amati.disconnect();
  }, []);

  return (
    <div ref={bingkai} style={{ '--geser': `${posisi}%` }} data-halus={halus || undefined}
      className="banding relative aspect-[4/3] select-none overflow-hidden rounded-2xl bg-slate-100 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-4 has-[:focus-visible]:outline-blue-700">
      <img src={hasil} alt={`Hasil jadi ${judul}`} draggable="false" className="absolute inset-0 h-full w-full object-cover" />
      <img src={desain} alt={`Desain ${judul}`} draggable="false" className="banding-desain absolute inset-0 h-full w-full bg-white object-contain" />
      <span aria-hidden="true" className="absolute bottom-3 left-3 rounded-lg bg-slate-950 px-3 py-2 text-xs font-semibold text-white">Desain</span>
      <span aria-hidden="true" className="absolute bottom-3 right-3 rounded-lg bg-white px-3 py-2 text-xs font-semibold text-slate-950">Hasil jadi</span>
      <span aria-hidden="true" className="banding-garis pointer-events-none absolute inset-y-0 w-0">
        <span className="absolute inset-y-0 -left-0.5 w-1 bg-slate-950" />
        <span className="absolute inset-y-0 -left-px border-l-2 border-dashed border-amber-400" />
        <span className="absolute -left-[22px] top-1/2 grid h-11 w-11 -translate-y-1/2 grid-flow-col place-content-center rounded-lg bg-slate-950 text-amber-400">
          <IkonSudutKiri sx={{ fontSize: 18 }} /><IkonSudutKanan sx={{ fontSize: 18 }} />
        </span>
      </span>
      <input type="range" min="0" max="100" value={posisi}
        aria-label="Geser untuk membandingkan desain dengan hasil jadi" aria-valuetext={`${posisi}% desain`}
        onChange={(e) => { setHalus(false); setPosisi(Number(e.target.value)); }}
        className="banding-geser absolute inset-0 m-0 h-full w-full cursor-ew-resize opacity-0" />
    </div>
  );
}
