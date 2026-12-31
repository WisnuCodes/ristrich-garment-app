import { IkonJarum } from '../atoms/ikon';

/** Label baju yang turun di tali, lalu nomor resinya dijahit dari kiri ke kanan. */
export default function LabelResi({ resi, children }) {
  return (
    <div className="label-resi relative mb-6 mt-4 pt-7">
      <svg aria-hidden="true" viewBox="0 0 24 44" className="absolute left-1/2 top-0 z-10 h-11 w-6 -translate-x-1/2" fill="none">
        <circle cx="12" cy="38" r="5.5" fill="#fff" />
        <path d="M12 38C9 26 5 15 8 5a4.2 4.2 0 0 1 8 0c3 10-1 21-4 33" stroke="#b45309" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
      <div className="relative rounded-xl bg-slate-950 px-6 pb-6 pt-9 text-white sm:px-7">
        <span aria-hidden="true" className="pointer-events-none absolute inset-1.5 rounded-lg border border-dashed border-amber-500/70" />
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-medium text-slate-300">Nomor resi</p>
            <span className="relative inline-block pb-2">
              <code className="label-nomor block select-all break-all font-mono text-xl font-semibold sm:text-2xl">{resi}</code>
              <span aria-hidden="true" className="label-nomor absolute inset-x-0 bottom-0 border-t-2 border-dashed border-amber-500" />
              <IkonJarum aria-hidden="true" className="label-jarum absolute bottom-0 text-white" />
            </span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
