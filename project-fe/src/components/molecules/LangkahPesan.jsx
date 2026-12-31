import { IkonCek, IkonJarum } from '../atoms/ikon';

/** Petunjuk langkah yang menempel di atas formulir. Benang antar langkah terjahit saat bagiannya lengkap. */
export default function LangkahPesan({ langkah }) {
  const lengkap = langkah.filter((l) => l.lengkap).length;

  return (
    <nav aria-label={`Kelengkapan pesanan, ${lengkap} dari ${langkah.length} bagian lengkap`}
      className="sticky top-16 xl:top-[72px] z-10 -mx-4 border-b border-slate-200 bg-slate-50 px-2 pb-2 pt-3 sm:mx-0 sm:px-0">
      <ol className="grid grid-flow-col auto-cols-fr">
        {langkah.map((l, i) => (
          <li key={l.id} className="relative min-w-0">
            {i < langkah.length - 1 && (
              <span aria-hidden="true" className="absolute left-[calc(50%+19px)] right-[calc(-50%+19px)] top-[13px]">
                <span className="absolute inset-x-0 border-t-2 border-dashed border-slate-300" />
                <span className="langkah-benang absolute inset-x-0 border-t-[3px] border-dashed border-amber-500 bg-slate-50" data-lengkap={l.lengkap || undefined} />
                {l.lengkap && <IkonJarum className="langkah-jarum absolute text-slate-900" />}
              </span>
            )}
            <a href={`#${l.id}`} className="group flex min-h-11 flex-col items-center gap-1 text-xs font-semibold">
              <span className={`grid h-7 w-7 place-items-center rounded-md border tabular-nums transition-colors ${
                l.lengkap ? 'border-slate-950 bg-slate-950 text-amber-400'
                  : l.salah ? 'border-rose-700 bg-rose-50 text-rose-800'
                  : 'border-slate-400 bg-white text-slate-700 group-hover:border-slate-900'}`}>
                {l.lengkap ? <IkonCek className="tombol-cek" sx={{ fontSize: 18 }} /> : i + 1}
              </span>
              <span className={l.lengkap ? 'text-slate-950' : 'text-slate-600 group-hover:text-slate-950'}>{l.label}</span>
              <span className="sr-only">{l.lengkap ? 'lengkap' : 'belum lengkap'}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
