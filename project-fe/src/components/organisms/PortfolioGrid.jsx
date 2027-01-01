import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useSearchParams } from 'react-router-dom';
import { useMediaQuery } from '@mui/material';
import Dialog from '@mui/material/Dialog';
import { IkonJarum, IkonPanahKanan, IkonPerbesar, IkonTutup } from '../atoms/ikon';
import { useIngatGulir } from '../../hooks/useIngatGulir';
import Kata from '../atoms/Kata';
import TautanPortofolio from '../atoms/TautanPortofolio';

export function quantity(item) {
  return item.jumlah_produksi > 0 ? item.jumlah_produksi.toLocaleString('id-ID') + ' pcs' : null;
}

/** Foto contoh dari Unsplash disimpan selebar 800 px, terlalu kecil untuk tampil besar. Foto unggahan tidak berubah. */
export const fotoBesar = (url) => (url?.includes('images.unsplash.com') ? url.replace('w=800', 'w=1600').replace('q=80', 'q=55') : url);

const fotoKecil = (url) => (url.includes('images.unsplash.com') ? url.replace('w=800', 'w=200') : url);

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

  if (!item.gambar_url) return <div className="porto-utama bg-slate-200"><Foto item={item} /></div>;

  return (
    <>
      <button type="button" data-foto-utama={item.id} aria-label={`Perbesar foto ${item.judul}`} onClick={() => setOpen(true)} onPointerMove={gerak} onPointerLeave={() => setLensa(null)}
        className="porto-utama relative block w-full cursor-zoom-in overflow-clip bg-slate-300 focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-amber-500">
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

function Proyek({ item, urut, aktif, onFocus }) {
  return (
    <li data-kartu-foto data-aktif={aktif || undefined} className="porto-proyek" style={{ '--i': urut }}>
      <div className="porto-lembar">
        <TautanPortofolio item={item} onFocus={onFocus} className="porto-panel group focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-amber-500">
          <span className="porto-foto relative block overflow-clip bg-slate-300 text-slate-950">
            <span className="porto-lapis"><Foto item={item} loading={urut === 0 ? 'eager' : 'lazy'} /></span>
            <span aria-hidden="true" className="porto-jahit" />
          </span>
          <div className="porto-isi">
            {quantity(item) && (
              <p className="porto-geser porto-jumlah font-display font-bold tracking-tight tabular-nums" style={{ '--d': 0 }}>
                <span className="block">{item.jumlah_produksi.toLocaleString('id-ID')}<small> pcs</small></span>
              </p>
            )}
            <h2 className="porto-geser porto-judul break-words font-display text-2xl font-bold leading-tight tracking-tight lg:text-4xl" style={{ '--d': 1 }}><Kata>{item.judul}</Kata></h2>
            {item.deskripsi_singkat && <p className="porto-geser line-clamp-3 max-w-prose text-base leading-relaxed lg:line-clamp-5 lg:text-lg" style={{ '--d': 2 }}>{item.deskripsi_singkat}</p>}
            <p className="porto-geser flex items-center gap-3 text-base font-semibold lg:text-lg" style={{ '--d': 3 }}>
              Lihat detail proyek <IkonPanahKanan aria-hidden="true" className="porto-panah" />
            </p>
          </div>
        </TautanPortofolio>
      </div>
      {urut > 0 && <span aria-hidden="true" className="porto-kelim"><i /><b><IkonJarum /></b></span>}
    </li>
  );
}

/** Jarak gulir tiap proyek dalam tinggi layar, sama dengan --langkah di CSS. */
const LANGKAH = 1.2;
const TENGAH_GELAR = 0.7;

/** Semua proyek bertumpuk di satu panggung. Scroll menggelar lembar berikutnya dari bawah, di atas lembar yang sekarang. */
function Panggung({ items, onClickCapture }) {
  const bagian = useRef(null);
  const gulir = useMediaQuery('(prefers-reduced-motion: no-preference) and (min-height: 35rem)', { noSsr: true })
    && CSS.supports('animation-timeline: view()');
  const [aktif, setAktif] = useState(0);

  useEffect(() => {
    if (!gulir) return undefined;
    const hitung = () => {
      const maju = -bagian.current.getBoundingClientRect().top / window.innerHeight;
      setAktif(Math.min(items.length - 1, Math.max(0, Math.floor((maju - TENGAH_GELAR) / LANGKAH) + 1)));
    };
    hitung();
    window.addEventListener('scroll', hitung, { passive: true });
    window.addEventListener('resize', hitung);
    return () => {
      window.removeEventListener('scroll', hitung);
      window.removeEventListener('resize', hitung);
    };
  }, [gulir, items.length]);

  const ke = (i, behavior) => window.scrollTo({ top: window.scrollY + bagian.current.getBoundingClientRect().top + i * LANGKAH * window.innerHeight, behavior });

  return (
    <div ref={bagian} data-gulir={gulir || undefined} className="porto-galeri mt-8 lg:mt-10" style={{ '--n': items.length }}>
      <div className="porto-panggung">
        <ul onClickCapture={onClickCapture}>
          {items.map((item, i) => (
            <Proyek key={item.id} item={item} urut={i} aktif={!gulir || i === aktif}
              // Tab bisa sampai ke proyek yang masih tertutup, jadi panggungnya ikut digulir ke sana.
              onFocus={(e) => { if (gulir && i !== aktif && e.currentTarget.matches(':focus-visible')) ke(i, 'instant'); }} />
          ))}
        </ul>
        {gulir && items.length > 1 && (
          <nav aria-label="Pilih proyek" className="porto-pilih" style={{ '--aktif': aktif }}>
            {items.map((item, i) => (
              <button key={item.id} type="button" onClick={() => ke(i, 'smooth')} aria-current={i === aktif ? 'true' : undefined} aria-label={item.judul}>
                {item.gambar_url && <img src={fotoKecil(item.gambar_url)} alt="" />}
              </button>
            ))}
          </nav>
        )}
      </div>
    </div>
  );
}

/** Galeri proyek dengan saringan jenis pakaian. */
export default function PortfolioGrid({ items }) {
  const [params, setParams] = useSearchParams();
  const categories = ['Semua', ...new Set(items.map((item) => item.kategori).filter(Boolean))];
  const selected = categories.includes(params.get('kategori')) ? params.get('kategori') : 'Semua';
  const visible = selected === 'Semua' ? items : items.filter((item) => item.kategori === selected);

  const ingatGulir = useIngatGulir('portofolio', true);

  const saring = (cat) => {
    const ganti = () => setParams(cat === 'Semua' ? {} : { kategori: cat }, { replace: true, preventScrollReset: true });
    if (cat === selected || !document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) ganti();
    else document.startViewTransition(() => flushSync(ganti)).ready.catch(() => {});
  };

  return (
    <>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div role="group" aria-label="Saring jenis pakaian" className="porto-saring hero-rise" style={{ '--i': 2 }}>
          {categories.map((cat) => (
            <button key={cat} type="button" aria-pressed={cat === selected} onClick={() => saring(cat)}>
              {cat} <span className="text-base font-semibold tabular-nums tracking-normal">{cat === 'Semua' ? items.length : items.filter((item) => item.kategori === cat).length}</span>
            </button>
          ))}
        </div>
        <p aria-live="polite" className="sr-only">{visible.length} proyek ditampilkan</p>
      </div>
      <Panggung key={selected} items={visible} onClickCapture={ingatGulir} />
    </>
  );
}
