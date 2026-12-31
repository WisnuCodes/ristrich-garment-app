import { IkonBerhasil, IkonGalat } from '../atoms/ikon';

export default function Pemberitahuan({ sukses = false, children }) {
  if (!children) return null;
  const Ikon = sukses ? IkonBerhasil : IkonGalat;
  return (
    <div key={typeof children === 'string' ? children : undefined} role={sukses ? 'status' : 'alert'} className={`pemberitahuan ${sukses ? 'pemberitahuan-sukses' : ''}`}>
      <span aria-hidden="true" className="pemberitahuan-ikon"><Ikon fontSize="small" /></span>
      <div className="min-w-0 flex-1 self-center px-3.5 py-2.5 [overflow-wrap:anywhere]">{children}</div>
    </div>
  );
}
