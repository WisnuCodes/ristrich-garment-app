import { IkonKurang, IkonSudutBawah, IkonTambah } from '../atoms/ikon';
import { gayaKain } from './AdeganLacak';
import { usePesananStore } from '../../stores/pesananStore';
import Busana from './Busana';
import { SIZE_CHART } from '../../constants/orderOptions';

export function SizeCounter({ jenis = 'kemeja', warna, error, fabric, stock, stockMessage }) {
  const { draftSizes, setSize, incrementSize, decrementSize, totalPcs } = usePesananStore();
  const terlebar = SIZE_CHART.at(-1);
  const shared = stock?.ukuran == null ? stock?.tersedia : null;
  const sharedLimit = shared != null && totalPcs >= shared;
  let ketersediaan = fabric && stockMessage;
  if (!ketersediaan && shared != null) ketersediaan = shared === 0 ? 'Stok bahan ini habis.' : `Stok bahan ini cukup untuk ${shared.toLocaleString('id-ID')} pcs, semua ukuran.`;
  if (!ketersediaan && fabric && !stock) ketersediaan = 'Ketersediaan bahan ini dicek admin.';

  return (
    <div>
      {ketersediaan && <p className="mb-3 text-[15px] text-slate-700">{ketersediaan}</p>}
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {SIZE_CHART.map(({ size, dada, badan }) => {
          const qty = draftSizes[size] || 0;
          const available = stock?.ukuran?.[size];
          const max = shared != null ? Math.max(0, shared - totalPcs + qty) : available;
          const over = available != null && qty > available;
          const soldOut = available === 0 || shared === 0;
          const limit = available != null && qty >= available;
          return (
            <li key={size} className="ukuran-kartu" data-isi={qty > 0 || undefined} data-lebih={over || undefined}>
              <Busana jenis={jenis} warna={warna} tahap={qty ? 4 : 0} logo={false} viewBox="30 30 340 366" className="ukuran-baju" style={{ ...gayaKain(warna), scale: `${dada / terlebar.dada} ${badan / terlebar.badan}` }} />
              <label htmlFor={`qty-${size}`} className="relative block">
                <span className="font-display text-2xl font-bold leading-none tracking-tight">{size}</span>
                <span className="mt-1.5 block text-[13px] leading-5 tabular-nums text-slate-700">
                  <span className="sr-only">Lebar dada kali panjang badan </span>{dada} x {badan} cm
                  {available != null && <span className="block">{soldOut ? 'Stok habis' : `Stok ${available.toLocaleString('id-ID')} pcs`}</span>}
                </span>
              </label>
              <div className="ukuran-atur">
                <button type="button" onClick={() => decrementSize(size)} disabled={!qty} aria-label={`Kurangi ukuran ${size}`}><IkonKurang fontSize="small" /></button>
                <input id={`qty-${size}`} type="number" inputMode="numeric" min="0" max={max ?? undefined}
                  value={qty || ''} placeholder="0" onChange={(e) => setSize(size, e.target.value)}
                  disabled={soldOut && !qty} aria-invalid={over || (sharedLimit && totalPcs > shared && qty > 0)} />
                <button type="button" disabled={sharedLimit || limit} onClick={() => incrementSize(size)} aria-label={`Tambah ukuran ${size}`}><IkonTambah fontSize="small" /></button>
              </div>
              {over && <p className="mt-2 text-sm font-semibold text-rose-700" role="alert">Kurangi {qty - available} pcs.</p>}
            </li>
          );
        })}
      </ul>
      {shared != null && totalPcs > shared && <p role="alert" className="mt-3 text-sm font-semibold text-rose-700">Kurangi jumlah pesanan sebanyak {totalPcs - shared} pcs.</p>}
      {error && <p role="alert" className="mt-3 text-sm font-semibold text-rose-700">{error}</p>}
      <details className="tanya group mt-3">
        <summary className="flex min-h-11 cursor-pointer items-center gap-2 text-[15px] font-semibold text-slate-950 hover:underline hover:underline-offset-4">
          Cara mengukur dan tabel lengkap
          <IkonSudutBawah fontSize="small" aria-hidden="true" className="transition-transform group-open:rotate-180" />
        </summary>
        <p className="text-[15px] leading-6 text-slate-700">Ukur lebar dada dari ketiak ke ketiak dan panjang badan dari bahu ke bawah. Toleransi jahit ±0,5 cm.</p>
        <table className="mt-3 w-full text-center text-sm tabular-nums">
          <thead><tr className="border-b-2 border-slate-950"><th className="py-2 text-left">Ukuran</th><th>Lebar dada</th><th>Panjang badan</th><th>Panjang lengan</th></tr></thead>
          <tbody>{SIZE_CHART.map((row) => (
            <tr className="border-b border-slate-200" key={row.size}>
              <th className="py-2 text-left">{row.size}</th><td>{row.dada} cm</td><td>{row.badan} cm</td><td>{row.lengan} cm</td>
            </tr>
          ))}</tbody>
        </table>
      </details>
    </div>
  );
}

export default SizeCounter;
