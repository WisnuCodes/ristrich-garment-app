import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import Close from '@mui/icons-material/Close';
import Search from '@mui/icons-material/Search';
import { stockLabel } from '../../hooks/useStokBahan';
import { SIZE_CHART } from '../../constants/orderOptions';

const sizes = SIZE_CHART.map(row => row.size);

function FabricStock({ value }) {
  const color = value == null ? 'text-slate-600' : value === 0 ? 'text-rose-800' : 'text-emerald-800';
  return (
    <span className={`inline-flex items-center gap-2 text-xs font-semibold tabular-nums ${color}`}>
      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-current shrink-0" />
      {value == null ? 'Cek dengan admin' : stockLabel(value)}
    </span>
  );
}

export default function StockDirectory({ items, failed, refresh }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rows = items?.filter(item => item.nama.toLowerCase().includes(query.trim().toLowerCase()));
  const close = () => {
    setOpen(false);
    setQuery('');
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}
        className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-slate-700 hover:underline underline-offset-4">
        <Search fontSize="small" /> Lihat stok semua bahan
      </button>
      <Dialog open={open} onClose={close} fullWidth maxWidth="sm" aria-labelledby="stock-title"
        PaperProps={{ sx: { m: 1.5, width: 'calc(100% - 24px)', borderRadius: '16px', maxHeight: '85dvh' } }}>
        <div className="p-4 sm:p-6 border-b border-slate-200">
          <div className="flex justify-between items-center">
            <h2 id="stock-title" className="font-bold text-xl text-slate-950">Stok bahan</h2>
            <button type="button" aria-label="Tutup daftar stok" onClick={close} className="w-11 h-11 rounded-lg hover:bg-slate-100"><Close /></button>
          </div>
          <p className="text-sm text-slate-600 mb-4">Cari bahan untuk melihat ukuran yang tersedia.</p>
          <input type="search" autoFocus aria-label="Cari bahan" value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Cari nama bahan" className="w-full rounded-lg border border-slate-500 px-3 min-h-11 text-sm" />
        </div>
        <div className="overflow-y-auto px-4 sm:px-6 text-sm">
          {failed ? <button type="button" onClick={refresh} className="underline min-h-11">Muat ulang stok</button>
            : !rows ? <p className="py-5">Memuat stok...</p>
            : !rows.length ? <p className="py-5">Bahan tidak ditemukan.</p>
            : <ul className="divide-y divide-slate-200">
                {rows.map(item => (
                  <li key={item.id} className="flex flex-wrap justify-between items-center gap-2 py-3">
                    <strong className="font-medium">{item.nama}</strong>
                    {item.ukuran ? (
                      <dl className="w-full grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {sizes.map(size => (
                          <div key={size} className="text-center bg-slate-50 py-2 rounded-md text-xs">
                            <dt className="font-semibold">{size}</dt>
                            <dd className="mt-1 tabular-nums">{stockLabel(item.ukuran[size])}</dd>
                          </div>
                        ))}
                      </dl>
                    ) : <FabricStock value={item.tersedia} />}
                  </li>
                ))}
              </ul>}
        </div>
      </Dialog>
    </>
  );
}
