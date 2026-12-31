import { useLayoutEffect, useState } from 'react';
import { useNavigationType, useSearchParams } from 'react-router-dom';
import Dialog from '@mui/material/Dialog';
import { IkonPanahKanan, IkonPerbesar, IkonTutup } from '../atoms/ikon';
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

/** Panel berikutnya bisa menutupi panel yang mendapat fokus Tab, jadi panelnya digulir ke depan dulu. */
const keDepan = (e) => e.currentTarget.matches(':focus-visible') && e.currentTarget.closest('li').scrollIntoView({ block: 'start' });

function Proyek({ item, utama }) {
  return (
    <li data-kartu-foto className="porto-proyek">
      <TautanPortofolio item={item} onFocus={keDepan} className="porto-panel group focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-amber-500">
        <span className="porto-foto relative block overflow-clip bg-slate-300 text-slate-950">
          <Foto item={item} loading={utama ? 'eager' : 'lazy'} />
          <span aria-hidden="true" className="porto-jahit" />
        </span>
        <div className="porto-isi">
          {quantity(item) && (
            <p className="porto-jumlah font-display font-bold tracking-tight tabular-nums" style={{ '--i': 0 }}>
              <span className="block">{item.jumlah_produksi.toLocaleString('id-ID')}<small> pcs</small></span>
            </p>
          )}
          <h2 className="porto-muncul break-words font-display text-2xl font-bold leading-tight tracking-tight lg:text-4xl" style={{ '--i': 1 }}>{item.judul}</h2>
          {item.deskripsi_singkat && <p className="porto-muncul line-clamp-3 max-w-prose text-base leading-relaxed lg:line-clamp-5 lg:text-lg" style={{ '--i': 2 }}>{item.deskripsi_singkat}</p>}
          <p className="porto-muncul flex items-center gap-3 text-base font-semibold lg:text-lg" style={{ '--i': 3 }}>
            Lihat detail proyek <IkonPanahKanan aria-hidden="true" className="porto-panah" />
          </p>
        </div>
      </TautanPortofolio>
    </li>
  );
}

// Browser memulihkan gulir sebelum daftar termuat, jadi posisi saat proyek dibuka disimpan sendiri.
let posisiDibuka = 0;

/** Galeri proyek. Tiap proyek mengisi layar, tertahan selama isinya muncul, lalu ditutup proyek berikutnya. */
export default function PortfolioGrid({ items }) {
  const [params, setParams] = useSearchParams();
  const categories = ['Semua', ...new Set(items.map((item) => item.kategori).filter(Boolean))];
  const selected = categories.includes(params.get('kategori')) ? params.get('kategori') : 'Semua';
  const visible = selected === 'Semua' ? items : items.filter((item) => item.kategori === selected);

  const tombolKembali = useNavigationType() === 'POP';

  useLayoutEffect(() => {
    if (tombolKembali && posisiDibuka) window.scrollTo({ top: posisiDibuka, behavior: 'instant' });
    posisiDibuka = 0;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div role="group" aria-label="Saring jenis pakaian" className="porto-saring hero-rise" style={{ '--i': 2 }}>
          {categories.map((cat) => (
            <button key={cat} type="button" aria-pressed={cat === selected} onClick={() => setParams(cat === 'Semua' ? {} : { kategori: cat }, { replace: true, preventScrollReset: true })}>
              {cat} <span className="text-base font-semibold tabular-nums tracking-normal">{cat === 'Semua' ? items.length : items.filter((item) => item.kategori === cat).length}</span>
            </button>
          ))}
        </div>
        <p aria-live="polite" className="sr-only">{visible.length} proyek ditampilkan</p>
      </div>
      <ul key={selected} onClickCapture={() => { posisiDibuka = window.scrollY; }} className="mt-8 lg:mt-10">
        {visible.map((item, i) => <Proyek key={item.id} item={item} utama={i === 0} />)}
      </ul>
    </>
  );
}
