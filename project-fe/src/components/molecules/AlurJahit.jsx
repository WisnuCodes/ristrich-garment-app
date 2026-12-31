import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { IkonJarum } from '../atoms/ikon';

const TAUTAN = 'inline-flex items-center min-h-[44px] text-sm font-semibold text-slate-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-900';

/** Benang menjahit dari tahap ke tahap mengikuti guliran, dan tidak terurai lagi saat digulir balik. */
export default function AlurJahit({ tahapan }) {
  const daftar = useRef(null);
  const ruas = tahapan.length - 1;
  const [sampai, setSampai] = useState(0);

  useEffect(() => {
    const el = daftar.current;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.style.setProperty('--p', 1);
      setSampai(ruas);
      return undefined;
    }
    let p = 0;
    let bingkai = 0;
    const ukur = () => {
      bingkai = 0;
      const { top, height } = el.getBoundingClientRect();
      const maju = (window.innerHeight * 0.8 - top) / Math.max(height, window.innerHeight * 0.5);
      if (maju <= p) return;
      p = Math.min(1, maju);
      el.style.setProperty('--p', p);
      setSampai(Math.floor(p * ruas));
      if (p === 1) lepas();
    };
    const jadwalkan = () => { bingkai ||= requestAnimationFrame(ukur); };
    const lepas = () => {
      cancelAnimationFrame(bingkai);
      window.removeEventListener('scroll', jadwalkan);
      window.removeEventListener('resize', jadwalkan);
    };
    window.addEventListener('scroll', jadwalkan, { passive: true });
    window.addEventListener('resize', jadwalkan);
    jadwalkan();
    return lepas;
  }, [ruas]);

  return (
    <ol ref={daftar} style={{ '--p': 0, '--n': ruas }} className="grid grid-cols-1 gap-y-10 lg:grid-cols-5 lg:gap-x-8">
      {tahapan.map(({ title, tool, desc, spec, tautan, Ikon }, i) => (
        <li key={title} data-ui="pipeline-step" style={{ '--i': i }} className="relative flex max-w-xl flex-col pl-16 lg:pl-0 lg:pt-16">
          {i < ruas && (
            <span aria-hidden="true" className="absolute -bottom-10 left-[21px] top-11 lg:-right-8 lg:bottom-auto lg:left-11 lg:top-[21px]">
              <span className="absolute inset-0 border-l-2 border-dashed border-slate-300 lg:border-l-0 lg:border-t-2" />
              <span className="alur-benang absolute inset-0 border-l-[3px] border-dashed border-amber-500 bg-slate-50 lg:border-l-0 lg:border-t-[3px]" />
              {sampai === i && <IkonJarum className="alur-jarum absolute text-slate-900 motion-reduce:hidden" />}
            </span>
          )}
          <span aria-hidden="true"
            className={`absolute left-0 top-0 grid h-11 w-11 place-items-center rounded-lg border transition-colors duration-300 ${sampai >= i
              ? 'border-slate-950 bg-slate-950 text-amber-400' : 'border-slate-300 bg-white text-slate-500'}`}>
            <Ikon />
          </span>
          <h3 className="font-display text-base font-bold leading-snug text-slate-950">{title}</h3>
          <p className="mt-1 text-xs font-medium text-slate-600">{tool}</p>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{desc}</p>
          <div className="mt-auto pt-4">
            {tautan
              ? <Link to={tautan} className={TAUTAN}>{spec}</Link>
              : <p className="flex min-h-[44px] items-center text-sm font-semibold tabular-nums text-slate-900">{spec}</p>}
          </div>
        </li>
      ))}
    </ol>
  );
}
