import { IkonJarum } from '../atoms/ikon';
import { formatTanggal, getStatusTheme } from '../../utils/formatters';

const TANGGAL = { day: 'numeric', month: 'short', year: 'numeric' };

/** Lima tahap produksi pada satu benang. Jahitannya sampai di tahap pesanan begitu `mulai`. */
export default function BenangTahap({ order, mulai = true, tegak = false }) {
  const langkah = order.status_step;
  return (
    <ol data-tegak={tegak || undefined} data-mulai={mulai || undefined} className="benang" style={{ '--langkah': langkah }}>
      {order.timeline.map((t, i) => {
        const nyala = i < langkah;
        const kini = i === langkah - 1;
        return (
          <li key={t.label} data-nyala={nyala || undefined} data-kini={kini || undefined} aria-current={kini ? 'step' : undefined} style={{ '--i': i }}>
            <span className="benang-nama">{getStatusTheme(t.label).label}</span>
            <span className="benang-tanggal">{nyala ? formatTanggal(t.tanggal, TANGGAL) || 'Belum dicatat' : <span className="sr-only">Belum</span>}</span>
          </li>
        );
      })}
      {langkah > 0 && <li aria-hidden="true" role="presentation" className="benang-jarum"><IkonJarum /></li>}
    </ol>
  );
}
