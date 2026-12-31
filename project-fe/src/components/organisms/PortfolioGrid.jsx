import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Dialog from '@mui/material/Dialog';
import { IkonPerbesar, IkonTutup } from '../atoms/ikon';
import { useKartuBergeser } from '../../hooks/useKartuBergeser';
import TautanPortofolio from '../atoms/TautanPortofolio';

export function quantity(item) {
  return item.jumlah_produksi > 0 ? item.jumlah_produksi.toLocaleString('id-ID') + ' pcs' : null;
}

/** Foto contoh dari Unsplash disimpan selebar 800 px, terlalu kecil untuk tampil besar. Foto unggahan tidak berubah. */
export const fotoBesar = (url) => (url?.includes('images.unsplash.com') ? url.replace('w=800', 'w=1600').replace('q=80', 'q=55') : url);

function Foto({ item, ...props }) {
  const [rusak, setRusak] = useState(false);
  if (!item.gambar_url || rusak) return <span className="grid h-full place-items-center text-base text-slate-700">Foto belum tersedia</span>;
  return <img src={fotoBesar(item.gambar_url)} alt={item.judul} onError={() => setRusak(true)} className="h-full w-full object-cover" {...props} />;
}

/** Foto utama di halaman detail. Kursor menjadi kaca pembesar, klik membuka foto utuh. */
export function ProjectPhoto({ item }) {
  const [open, setOpen] = useState(false);
  const [lensa, setLensa] = useState(null);

  const gerak = (e) => {
    if (e.pointerType !== 'mouse') return;
    const kotak = e.currentTarget.getBoundingClientRect();
    const foto = e.currentTarget.querySelector('img');
    if (!foto?.naturalWidth) return;
    const skala = Math.max(kotak.width / foto.naturalWidth, kotak.height / foto.naturalHeight) * 2;
    const [w, h] = [foto.naturalWidth * skala, foto.naturalHeight * skala];
    const [x, y] = [e.clientX - kotak.left, e.clientY - kotak.top];
    // Foto dipotong di tengah oleh object-cover, jadi titik di bawah kursor dihitung dari tengah.
    setLensa({
      left: x, top: y,
      backgroundImage: `url("${foto.currentSrc}")`,
      backgroundSize: `${w}px ${h}px`,
      backgroundPosition: `calc(5.5rem - ${w / 2 + (x - kotak.width / 2) * 2}px) calc(5.5rem - ${h / 2 + (y - kotak.height / 2) * 2}px)`,
    });
  };

  if (!item.gambar_url) return <div className="porto-utama rounded-lg bg-slate-200"><Foto item={item} /></div>;

  return (
    <>
      <button type="button" data-foto-utama={item.id} aria-label={`Perbesar foto ${item.judul}`} onClick={() => setOpen(true)} onPointerMove={gerak} onPointerLeave={() => setLensa(null)}
        className="porto-utama relative block w-full cursor-zoom-in overflow-clip rounded-lg bg-slate-200 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
        <Foto item={item} fetchpriority="high" />
        {lensa && <span aria-hidden="true" className="porto-lensa" style={lensa} />}
        <span className="absolute bottom-3 right-3 flex min-h-11 items-center gap-2 rounded-lg bg-white px-3 text-sm font-semibold text-slate-950">
          <IkonPerbesar fontSize="small" />Lihat foto utuh
        </span>
      </button>
      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="lg" aria-label={item.judul}>
        <div className="relative overflow-auto bg-slate-950 text-white">
          <button type="button" aria-label="Tutup foto" onClick={() => setOpen(false)} className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-lg bg-slate-900 hover:bg-slate-700">
            <IkonTutup />
          </button>
          <img src={fotoBesar(item.gambar_url)} alt={item.judul} className="max-h-[80dvh] w-full object-contain" />
          <p className="p-5 text-base font-semibold">{item.judul}</p>
        </div>
      </Dialog>
    </>
  );
}

function Proyek({ item, besar }) {
  return (
    <li data-kartu-foto data-besar={besar || undefined} className="porto-proyek min-w-0">
      <TautanPortofolio item={item} className="porto-tautan group rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">
        <span className="porto-foto relative block overflow-clip rounded-lg bg-slate-200">
          <Foto item={item} loading={besar ? 'eager' : 'lazy'} />
          <span aria-hidden="true" className="porto-jahit" />
        </span>
        <div className="porto-isi">
          {quantity(item) && <p className="porto-jumlah font-display font-bold leading-none tracking-tight tabular-nums">{quantity(item)}</p>}
          <div className="min-w-0">
            <h2 className="break-words font-display text-xl font-bold leading-snug tracking-tight decoration-amber-500 decoration-2 underline-offset-4 group-hover:underline lg:text-2xl">{item.judul}</h2>
            <p className="mt-2 max-w-prose text-base leading-relaxed text-slate-700">{item.deskripsi_singkat}</p>
          </div>
        </div>
      </TautanPortofolio>
    </li>
  );
}

/** Galeri proyek. Tiap lima proyek diulang susunannya: satu lebar penuh, lalu dua baris berpasangan. */
export default function PortfolioGrid({ items }) {
  const [params, setParams] = useSearchParams();
  const categories = ['Semua', ...new Set(items.map((item) => item.kategori).filter(Boolean))];
  const selected = categories.includes(params.get('kategori')) ? params.get('kategori') : 'Semua';
  const visible = selected === 'Semua' ? items : items.filter((item) => item.kategori === selected);
  const wadah = useKartuBergeser(visible);

  return (
    <>
      <div role="group" aria-label="Saring jenis pakaian" className="porto-saring hero-rise" style={{ '--i': 2 }}>
        {categories.map((cat) => (
          <button key={cat} type="button" aria-pressed={cat === selected} onClick={() => setParams(cat === 'Semua' ? {} : { kategori: cat }, { replace: true, preventScrollReset: true })}>
            {cat} <span className="text-base font-semibold tabular-nums tracking-normal">{cat === 'Semua' ? items.length : items.filter((item) => item.kategori === cat).length}</span>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="sr-only">{visible.length} proyek ditampilkan</p>
      <ul ref={wadah} className="porto relative mt-8 lg:mt-10">
        {visible.map((item, i) => <Proyek key={item.id} item={item} besar={i % 5 === 0} />)}
      </ul>
    </>
  );
}
