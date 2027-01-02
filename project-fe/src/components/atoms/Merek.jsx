import Logo from './Logo';

/** Logo dengan nama usaha di sampingnya. Dipasang langsung di dalam tautannya supaya jarumnya ikut bergerak saat ditunjuk. */
export default function Merek({ baris, logo, gelap }) {
  return (
    <>
      <Logo className={logo} />
      <span className="min-w-0 font-display">
        <span className="block truncate text-base xl:text-[15px] max-[359px]:whitespace-normal font-bold leading-5 tracking-tight">Ristrich Garment</span>
        {baris && <span className={`block truncate text-[13px] max-[359px]:hidden leading-[1.125rem] ${gelap ? 'text-slate-300' : 'text-slate-600'}`}>{baris}</span>}
      </span>
    </>
  );
}
