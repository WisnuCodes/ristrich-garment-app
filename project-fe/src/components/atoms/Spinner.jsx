import { IkonJarum } from './ikon';
import './tunggu.css';

/** Tanda tunggu: kain berjalan di bawah jarum yang terus menjahit. */
export function Spinner({ size = 24, className = '', label = 'Memuat data...' }) {
  return (
    <div role="status" className={`tunggu ${className}`} style={{ '--u': `${size}px` }}>
      <span aria-hidden="true" className="tunggu-kain"><i /><b><IkonJarum /></b></span>
      {label && <span className="text-sm font-medium">{label}</span>}
    </div>
  );
}

/** Tunggu sepenuh layar. Baru terlihat setelah sesaat, jadi muatan yang cepat tidak berkedip. */
export function LayarTunggu({ label }) {
  return <div className="tunggu-layar"><Spinner size={44} label={label} /></div>;
}

export default Spinner;
