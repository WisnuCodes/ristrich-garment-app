import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import TautanPortofolio from '../atoms/TautanPortofolio';
import { IkonPanahKanan, IkonPanahKiri } from '../atoms/ikon';
import { quantity } from './PortfolioGrid';
import Button from '../atoms/Button';

const FOKUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700';

/** Foto selebar layar, rinciannya di panel kain yang dipotong miring di sebelahnya. Foto kecil di bawahnya memilih pesanan. */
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
      <div data-kartu-foto className="kirim-panggung">
        <div className="kirim-bingkai relative h-80 overflow-clip bg-slate-200 sm:h-[28rem] lg:h-auto"
          onTouchStart={(e) => { sentuh.current = [e.touches[0].clientX, e.touches[0].clientY]; }} onTouchEnd={items.length > 1 ? lepas : undefined}>
          <TautanPortofolio key={item.id} item={item} aria-label={`Lihat detail ${item.judul}`} data-ganti={lalu !== null || undefined}
            className="kirim-foto absolute inset-0 z-10 block overflow-clip focus-visible:outline focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-blue-700">
            <img src={item.gambar_url} alt={item.judul} className="h-full w-full object-cover" />
          </TautanPortofolio>
          {sebelumnya && <img key={`lalu-${kini}`} src={sebelumnya.gambar_url} alt="" className="kirim-lalu absolute inset-0 h-full w-full object-cover" />}
          {sebelumnya && <span key={`jahit-${kini}`} aria-hidden="true" className="kirim-jahit" />}
          {items.length > 1 && (
            <div className="kirim-tombol absolute bottom-4 left-4 z-20 flex gap-2 lg:bottom-6">
              <button type="button" aria-label="Pesanan sebelumnya" onClick={() => pilih(kini - 1, -1)} className="tombol tombol-secondary tombol-lg tombol-ikon"><IkonPanahKiri /></button>
              <button type="button" aria-label="Pesanan berikutnya" onClick={() => pilih(kini + 1, 1)} className="tombol tombol-secondary tombol-lg tombol-ikon"><IkonPanahKanan /></button>
            </div>
          )}
        </div>

        <div className="kirim-panel text-slate-950">
          <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="kirim-sisi"><path d="M100 0 0 100" /></svg>
          <div key={item.id} data-ganti={lalu !== null || undefined} className="kirim-isi">
            <p className="flex flex-wrap items-baseline gap-x-4">
              <span className="whitespace-nowrap font-display text-5xl font-bold tracking-tight tabular-nums lg:text-6xl">{quantity(item)}</span>
              <span className="text-base font-semibold">{item.kategori}</span>
            </p>
            <h3 className="mt-4 font-display text-2xl font-bold leading-tight tracking-tight lg:text-3xl lg:leading-tight">{item.judul}</h3>
            <p className="mt-3 line-clamp-4 max-w-md text-base leading-relaxed">{item.deskripsi_singkat}</p>
            {(item.klien || item.bahan_terpakai) && (
              <div className="mt-3 text-base">
                {[['Klien', item.klien], ['Bahan', item.bahan_terpakai]].map(([label, nilai]) => nilai && (
                  <p key={label}>{label}: <span className="font-semibold">{nilai}</span></p>
                ))}
              </div>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
              <Button as={Link} to={`/pesan?${new URLSearchParams({ kategori: item.kategori || '' })}`} variant="primary" size="lg">Pesan model serupa</Button>
              <TautanPortofolio item={item} className="inline-flex min-h-11 items-center text-base font-semibold underline decoration-2 underline-offset-4 hover:no-underline">Lihat detail</TautanPortofolio>
            </div>
          </div>
        </div>
      </div>

      {items.length > 1 && (
        <ul ref={deret} aria-label="Pilih pesanan" className="kirim-deret relative mx-auto mt-6 flex max-w-7xl gap-3 overflow-x-auto px-4 pb-3 pt-1 sm:px-6 lg:gap-4 lg:px-8">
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
