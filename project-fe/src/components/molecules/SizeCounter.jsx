import React from 'react';
import Add from '@mui/icons-material/Add';
import Remove from '@mui/icons-material/Remove';
import { usePesananStore } from '../../stores/pesananStore';
import { SIZE_CHART } from '../../constants/orderOptions';

const control = 'grid place-items-center h-11 w-11 rounded-md text-slate-900 hover:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-50 focus-visible:outline-slate-900';

export function SizeCounter({ error, fabric, stock, stockMessage }) {
  const { draftSizes, setSize, incrementSize, decrementSize, totalPcs } = usePesananStore();
  const shared = stock?.ukuran == null ? stock?.tersedia : null;
  const sharedLimit = shared != null && totalPcs >= shared;

  return (
    <div>
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="flex flex-wrap gap-2 items-center justify-between px-4 py-3 bg-slate-50 text-sm">
          <strong className="break-words min-w-0">{fabric || 'Pilih bahan terlebih dahulu'}</strong>
          {fabric && <span className="text-slate-600">
            {stockMessage || (shared != null
              ? (shared === 0 ? 'Stok habis' : `Maksimal ${shared.toLocaleString('id-ID')} pcs untuk semua ukuran`)
              : !stock?.ukuran && 'Admin akan memeriksa ketersediaan bahan')}
          </span>}
        </div>
        <ul className="divide-y divide-slate-200 border-y border-slate-200">
          {SIZE_CHART.map(({ size }) => {
            const qty = draftSizes[size] || 0;
            const available = stock?.ukuran?.[size];
            const max = shared != null ? Math.max(0, shared - totalPcs + qty) : available;
            const over = available != null && qty > available;
            const soldOut = available === 0 || shared === 0;
            const limit = available != null && qty >= available;
            return (
              <li key={size} className="grid grid-cols-[1fr_auto] items-center gap-2 px-3 sm:px-4 py-3">
                <label htmlFor={`qty-${size}`} className="flex flex-col sm:flex-row sm:items-center gap-x-4 gap-y-1">
                  <span className="text-base font-semibold sm:w-10">{size}</span>
                  {available != null && (
                    <span className={`text-xs tabular-nums ${over ? 'text-rose-800 font-semibold' : 'text-slate-600'}`}>
                      {soldOut ? 'Habis' : `Tersedia ${available.toLocaleString('id-ID')} pcs`}
                    </span>
                  )}
                </label>
                <div className={`flex items-center border rounded-lg ${over ? 'border-rose-700' : 'border-slate-300'}`}>
                  <button type="button" className={control} onClick={() => decrementSize(size)} disabled={!qty} aria-label={`Kurangi ukuran ${size}`}>
                    <Remove fontSize="small" />
                  </button>
                  <input id={`qty-${size}`} type="number" inputMode="numeric" min="0" max={max ?? undefined}
                    value={qty || ''} placeholder="0" onChange={e => setSize(size, e.target.value)}
                    disabled={soldOut && !qty} aria-invalid={over || (sharedLimit && totalPcs > shared && qty > 0)}
                    className="w-14 sm:w-20 h-11 text-center text-sm font-semibold tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none disabled:bg-slate-50 focus-visible:outline-slate-900" />
                  <button type="button" className={control + ' bg-slate-100'} disabled={sharedLimit || limit}
                    onClick={() => incrementSize(size)} aria-label={`Tambah ukuran ${size}`}>
                    <Add fontSize="small" />
                  </button>
                </div>
                {over && <p className="col-span-full text-sm text-rose-800" role="alert">Kurangi ukuran {size} sebanyak {qty - available} pcs.</p>}
              </li>
            );
          })}
        </ul>
        <div className="px-4 py-4 flex justify-between items-center text-sm font-semibold bg-slate-50">
          Total pesanan <span className="tabular-nums" aria-live="polite">{totalPcs.toLocaleString('id-ID')} pcs</span>
        </div>
      </div>
      {shared != null && totalPcs > shared && <p role="alert" className="mt-2 text-sm text-rose-800">Kurangi jumlah pesanan sebanyak {totalPcs - shared} pcs.</p>}
      {error && <p className="mt-2 text-sm text-rose-800">{error}</p>}
      <details className="text-sm text-slate-700 mt-2">
        <summary className="cursor-pointer py-3 font-semibold">Panduan ukuran (cm)</summary>
        <table className="w-full text-xs sm:text-sm text-center tabular-nums">
          <thead><tr><th>Ukuran</th><th>Lebar dada</th><th>Panjang badan</th><th>Panjang lengan</th></tr></thead>
          <tbody>{SIZE_CHART.map(row => (
            <tr className="border-t border-slate-200" key={row.size}>
              <th className="py-2">{row.size}</th><td>{row.dada}</td><td>{row.badan}</td><td>{row.lengan}</td>
            </tr>
          ))}</tbody>
        </table>
        <p className="text-xs mt-2">Ukur lebar dada dari ketiak ke ketiak dan panjang badan dari bahu ke bawah. Toleransi jahit ±0,5 cm.</p>
      </details>
    </div>
  );
}

export default SizeCounter;
