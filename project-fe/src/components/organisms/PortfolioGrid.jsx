import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Dialog from '@mui/material/Dialog';
import { IkonPanahKanan, IkonPerbesar, IkonTutup } from '../atoms/ikon';
import { useKartuBergeser } from '../../hooks/useKartuBergeser';
import { usePortofolio } from '../../hooks/usePortofolio';
import Spinner from '../atoms/Spinner';
import TautanPortofolio from '../atoms/TautanPortofolio';

export function quantity(item) {
  return item.jumlah_produksi > 0 ? item.jumlah_produksi.toLocaleString('id-ID') + ' pcs' : null;
}

export function ProjectPhoto({ item, detail = false }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const src = item.gambar_url || item.foto_url;
  const frame = detail ? 'aspect-[4/3] rounded-2xl' : 'aspect-[3/2]';

  if (!src || failed) {
    return <div className={`grid place-items-center bg-slate-100 text-sm text-slate-600 ${frame}`}>Foto belum tersedia</div>;
  }

  return (
    <>
      <button type="button" data-foto-utama={detail ? item.id : undefined} aria-label={`Perbesar foto ${item.judul}`} onClick={() => setOpen(true)}
        className={`group relative block w-full overflow-hidden bg-slate-100 cursor-zoom-in focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-amber-500 focus-visible:z-10 ${frame}`}>
        <img src={src} alt={item.judul} loading={detail ? 'eager' : 'lazy'} onError={() => setFailed(true)}
          className="w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105" />
        <span className="absolute right-3 bottom-3 flex items-center gap-2 rounded-lg bg-white p-2 text-xs font-semibold group-hover:bg-amber-400 group-focus-visible:bg-amber-400">
          <IkonPerbesar fontSize="small" />{detail && 'Perbesar foto'}
        </span>
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="lg" aria-label={item.judul}>
        <div data-kartu-foto className="relative bg-slate-950 text-white overflow-auto">
          <button aria-label="Tutup foto" onClick={() => setOpen(false)}
            className="absolute top-3 right-3 bg-slate-900 rounded-lg p-2.5 hover:bg-slate-700">
            <IkonTutup />
          </button>
          <img src={src} alt={item.judul} className="w-full max-h-[72dvh] object-contain" />
          <div className="flex flex-wrap items-center justify-between gap-3 p-5 text-sm">
            <strong>{item.judul}</strong>
            {!detail && <TautanPortofolio item={item} className="text-amber-400 py-3 hover:underline">Lihat detail</TautanPortofolio>}
          </div>
        </div>
      </Dialog>
    </>
  );
}

export function ProjectCards({ items }) {
  const wadah = useKartuBergeser(items);

  return (
    <div ref={wadah} className="relative grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {items.map(item => (
        <article key={item.id} data-ui="portfolio-card" data-kartu-foto className="min-w-0 bg-white rounded-2xl border border-slate-200 overflow-hidden flex flex-col hover:border-slate-400 transition-colors">
          <ProjectPhoto item={item} />
          <TautanPortofolio item={item} className="group flex flex-col flex-1 px-5 pt-5 focus-visible:outline-offset-[-4px]">
            <div className="flex justify-between gap-3 items-center text-xs font-semibold">
              <span className="text-amber-800">{item.kategori}</span>
              <span className="font-mono tabular-nums text-slate-600">{quantity(item)}</span>
            </div>
            <h3 className="mt-2 text-lg font-bold font-display tracking-tight leading-snug break-words group-hover:underline underline-offset-4">{item.judul}</h3>
            <p className="mt-2 mb-5 text-sm text-slate-600 leading-relaxed line-clamp-2">{item.deskripsi_singkat}</p>
            <span className="mt-auto border-t border-slate-200 flex items-center justify-between py-4 text-sm font-semibold">
              Lihat detail <IkonPanahKanan fontSize="small" className="motion-safe:transition-transform motion-safe:group-hover:translate-x-1" />
            </span>
          </TautanPortofolio>
        </article>
      ))}
    </div>
  );
}

export default function PortfolioGrid() {
  const { items, loading, error, refresh } = usePortofolio();
  const [params, setParams] = useSearchParams();
  const categories = ['Semua', ...new Set(items.map(item => item.kategori).filter(Boolean))];
  const selected = categories.includes(params.get('kategori')) ? params.get('kategori') : 'Semua';
  const visible = selected === 'Semua' ? items : items.filter(item => item.kategori === selected);

  if (loading) return <div className="py-20 text-center"><Spinner label="Memuat portofolio..." /></div>;
  if (error) return <div role="alert" className="py-10 text-center">{error} <button className="underline p-3" onClick={refresh}>Coba lagi</button></div>;
  if (!items.length) return <p className="py-12 text-center text-slate-600">Belum ada proyek yang ditampilkan.</p>;

  return (
    <section data-ui="portfolio-grid" aria-label="Galeri proyek">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 border-b border-slate-200 pb-5">
        <div className="hidden sm:flex flex-wrap gap-1" role="group" aria-label="Jenis pakaian">
          {categories.map(cat => (
            <button key={cat} aria-pressed={cat === selected} onClick={() => setParams(cat === 'Semua' ? {} : { kategori: cat })}
              className="rounded-lg min-h-11 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-200 aria-pressed:bg-slate-900 aria-pressed:text-white">
              {cat}
            </button>
          ))}
        </div>
        <select aria-label="Jenis pakaian" className="sm:hidden bg-white border border-slate-500 rounded-lg min-h-11 px-3 flex-1 text-sm font-semibold"
          value={selected} onChange={e => setParams(e.target.value === 'Semua' ? {} : { kategori: e.target.value })}>
          {categories.map(cat => <option key={cat} value={cat}>{cat === 'Semua' ? 'Semua kategori' : cat}</option>)}
        </select>
        <span aria-live="polite" className="text-sm text-slate-600 tabular-nums">{visible.length} proyek</span>
      </div>
      <ProjectCards items={visible} />
    </section>
  );
}
