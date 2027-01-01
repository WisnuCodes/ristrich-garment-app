import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import TautanPortofolio from '../atoms/TautanPortofolio';
import { IkonPanahKanan, IkonPanahKiri } from '../atoms/ikon';
import { quantity } from './PortfolioGrid';

const FOKUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700';

/** Satu foto besar dengan label gantung berisi rincian pesanannya. Foto kecil di bawahnya memilih pesanan. */
export default function PesananTerkirim({ items }) {
  const [{ kini, lalu, arah }, setPilih] = useState({ kini: 0, lalu: null, arah: 1 });
  const deret = useRef(null);
  const sentuh = useRef(null);
  const item = items[kini];
  const sebelumnya = items[lalu];

  const pilih = (tujuan, ke = tujuan > kini ? 1 : -1) => {
    const i = (tujuan + items.length) % items.length;
    if (i === kini) return;
    setPilih({ kini: i, lalu: kini, arah: ke });
    const kotak = deret.current.children[i];
    deret.current.scrollTo({
      left: kotak.offsetLeft - (deret.current.clientWidth - kotak.offsetWidth) / 2,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  };

  const lepas = (e) => {
    const { clientX, clientY } = e.changedTouches[0];
    const [x, y] = sentuh.current;
    if (Math.abs(clientX - x) > 48 && Math.abs(clientX - x) > Math.abs(clientY - y)) {
      const ke = clientX < x ? 1 : -1;
      pilih(kini + ke, ke);
    }
  };

  return (
    <div className="kirim mt-10 lg:mt-12" style={{ '--arah': arah }}>
      <p aria-live="polite" className="sr-only">{lalu !== null && `${item.judul}, ${kini + 1} dari ${items.length}`}</p>
      <div data-kartu-foto className="grid lg:grid-cols-12">
        <div className="kirim-bingkai relative col-start-1 row-start-1 h-80 overflow-clip rounded-lg bg-slate-200 sm:h-[28rem] lg:col-end-10 lg:h-auto lg:min-h-[clamp(28rem,74vh,46rem)]"
          onTouchStart={(e) => { sentuh.current = [e.touches[0].clientX, e.touches[0].clientY]; }} onTouchEnd={items.length > 1 ? lepas : undefined}>
          <TautanPortofolio key={item.id} item={item} aria-label={`Lihat detail ${item.judul}`} data-ganti={lalu !== null || undefined}
            className="kirim-foto absolute inset-0 z-10 block overflow-clip focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-blue-700">
            <img src={item.gambar_url} alt={item.judul} className="h-full w-full object-cover" />
          </TautanPortofolio>
          {sebelumnya && <img key={`lalu-${kini}`} src={sebelumnya.gambar_url} alt="" className="kirim-lalu absolute inset-0 h-full w-full object-cover" />}
          {sebelumnya && <span key={`jahit-${kini}`} aria-hidden="true" className="kirim-jahit" />}
          {items.length > 1 && (
            <div className="kirim-tombol absolute bottom-14 left-4 z-20 flex gap-2 lg:bottom-6">
              <button type="button" aria-label="Pesanan sebelumnya" onClick={() => pilih(kini - 1, -1)} className="tombol tombol-secondary tombol-lg tombol-ikon"><IkonPanahKiri /></button>
              <button type="button" aria-label="Pesanan berikutnya" onClick={() => pilih(kini + 1, 1)} className="tombol tombol-secondary tombol-lg tombol-ikon"><IkonPanahKanan /></button>
            </div>
          )}
        </div>

        <div className="kirim-gantung relative z-20 mx-4 -mt-10 sm:mx-8 lg:col-start-9 lg:col-end-13 lg:row-start-1 lg:mx-0 lg:mt-0 lg:pb-8 lg:pl-4">
          <div key={item.id} data-ganti={lalu !== null || undefined} className="kirim-ayun">
            <svg aria-hidden="true" viewBox="0 0 60 84" className="relative z-10 mx-auto -mb-9 hidden h-[84px] w-[60px] lg:block">
              <path d="M30 6C18 26 20 50 30 66M30 6C42 26 40 50 30 66" fill="none" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
              <circle cx="30" cy="6" r="5" fill="#0f172a" />
            </svg>
            <div className="kirim-label px-6 pb-7 pt-14 text-slate-950 lg:px-8">
              <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="whitespace-nowrap font-display text-4xl font-bold tracking-tight tabular-nums lg:text-5xl">{quantity(item)}</span>
                <span className="text-sm font-semibold">{item.kategori}</span>
              </p>
              <h3 className="mt-4 border-t-2 border-dashed border-slate-950/40 pt-4 font-display text-xl font-bold leading-snug lg:min-h-[4.75rem]">{item.judul}</h3>
              <p className="mt-2 line-clamp-4 text-sm leading-relaxed">{item.deskripsi_singkat}</p>
              {[['Klien', item.klien], ['Bahan', item.bahan_terpakai]].map(([label, nilai]) => nilai && (
                <p key={label} className="mt-2 text-sm">{label}: <span className="font-semibold">{nilai}</span></p>
              ))}
              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
                <Link to={`/pesan?${new URLSearchParams({ kategori: item.kategori || '' })}`} className="tombol tombol-primary tombol-md">Pesan model serupa</Link>
                <TautanPortofolio item={item} className="inline-flex min-h-11 items-center text-sm font-semibold underline decoration-2 underline-offset-4 hover:no-underline">Lihat detail</TautanPortofolio>
              </div>
            </div>
          </div>
        </div>
      </div>

      {items.length > 1 && (
        <ul ref={deret} aria-label="Pilih pesanan" className="kirim-deret relative -mx-4 mt-6 flex gap-3 overflow-x-auto px-4 pb-3 pt-1 sm:mx-0 sm:px-1 lg:gap-4">
          {items.map((p, i) => (
            <li key={p.id} className="w-32 shrink-0 sm:w-40 lg:w-auto lg:min-w-0 lg:flex-1" style={{ '--i': i }}>
              <button type="button" aria-current={i === kini || undefined} onClick={() => pilih(i)} className={`kirim-pilih block w-full rounded-lg text-left ${FOKUS}`}>
                <img src={p.gambar_url} alt="" className="h-20 w-full rounded-lg bg-slate-200 object-cover lg:h-24" />
                <span className="mt-3 line-clamp-2 text-sm font-semibold leading-snug">{p.judul}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
