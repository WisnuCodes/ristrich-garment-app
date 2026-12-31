import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { jenisProduk } from '../atoms/ikon';
import { gayaKain } from '../molecules/AdeganLacak';
import Busana, { WARNA_JENIS } from '../molecules/Busana';
import { formatRupiah } from '../../constants/orderOptions';

/** Pakaian di rel gantungan. Satu panel terbuka; di layar lebar melebar ke samping, di HP memanjang ke bawah. */
export default function RelProduk({ daftar }) {
  const [buka, setBuka] = useState(0);
  const jeda = useRef(null);
  useEffect(() => () => clearTimeout(jeda.current), []);

  // Jeda pendek supaya panel tidak ikut terbuka saat kursor hanya lewat.
  const arahkan = (i) => (e) => {
    clearTimeout(jeda.current);
    if (e.pointerType === 'mouse' && window.matchMedia('(min-width: 1280px)').matches) jeda.current = setTimeout(() => setBuka(i), 140);
  };

  const ketuk = (i) => (e) => {
    const panel = e.currentTarget.closest('li');
    clearTimeout(jeda.current);
    setBuka(i);
    // Panel lain yang menutup menggeser halaman, jadi panel ini dibawa kembali ke layar setelah selesai membuka.
    jeda.current = setTimeout(() => panel.scrollIntoView({
      block: 'nearest',
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    }), 440);
  };

  return (
    <ul className="rel" style={{ '--n': daftar.length }} onPointerLeave={() => clearTimeout(jeda.current)}>
      {daftar.map((p, i) => {
        const jenis = jenisProduk(p.nama_layanan);
        const warna = WARNA_JENIS[jenis];
        const terbuka = buka === i;
        return (
          <li key={p.id} className="rel-panel scroll-mt-20" data-buka={terbuka || undefined} style={{ ...gayaKain(warna), '--i': i }} onPointerEnter={arahkan(i)}>
            <h3>
              <button type="button" aria-expanded={terbuka} aria-controls={`rel-${p.id}`} onClick={ketuk(i)} className="rel-tombol">
                <span className="rel-gantung">
                  <span className="rel-goyang">
                    {jenis
                      ? <Busana jenis={jenis} warna={warna} gantungan viewBox="20 0 360 400" className="rel-datang block w-full" />
                      : <img src={p.gambar_url} alt="" loading="lazy" className="rel-datang aspect-[9/10] w-full object-cover" />}
                  </span>
                </span>
                <span className="rel-nama">
                  <span className="block font-bold leading-snug">{p.nama_layanan}</span>
                  <span className="mt-1 block font-medium tabular-nums">mulai <span className="whitespace-nowrap">{formatRupiah(p.harga_dasar)}</span></span>
                </span>
              </button>
            </h3>
            <div id={`rel-${p.id}`} className="rel-rinci">
              <div className="rel-isi">
                <p aria-hidden="true" className="hidden font-display text-2xl font-bold leading-tight tracking-tight xl:block">{p.nama_layanan}</p>
                <p aria-hidden="true" className="mt-2 hidden text-lg font-semibold tabular-nums xl:block">mulai {formatRupiah(p.harga_dasar)}</p>
                <ul className="space-y-1.5 text-sm xl:mt-5" aria-label="Pilihan bahan">
                  {(p.bahan || []).slice(0, 4).map((b) => (
                    <li key={b.nama} className="flex justify-between gap-3">
                      <span>{b.nama}</span>
                      <span className="shrink-0 font-semibold tabular-nums">{b.selisih > 0 ? `+${formatRupiah(b.selisih)}` : 'harga dasar'}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm font-semibold">
                  {[p.minimal_order && `Minimal ${p.minimal_order} pcs`, p.estimasi_hari && `sekitar ${p.estimasi_hari} hari kerja`].filter(Boolean).join(', ')}
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1">
                  <Link to={`/pesan?${new URLSearchParams({ kategori: p.nama_layanan, ...(warna && { warna }) })}`} className="tombol tombol-primary tombol-md">Pesan ini</Link>
                  <Link to={`/layanan/${p.id}`} className="inline-flex min-h-11 items-center text-sm font-semibold underline decoration-2 underline-offset-4 hover:decoration-white">Lihat detail</Link>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
