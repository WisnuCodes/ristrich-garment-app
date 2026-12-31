import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import RupiahBergerak from '../atoms/RupiahBergerak';
import { jenisProduk } from '../atoms/ikon';
import { gayaKain } from '../molecules/AdeganLacak';
import Busana, { WARNA_JENIS } from '../molecules/Busana';
import { FABRIC_COLORS, WARNA_POPULER, formatRupiah } from '../../constants/orderOptions';

/**
 * Satu produk yang bahan dan warnanya bisa dicoba. Harga, gambar, dan tautan pesannya mengikuti pilihan itu.
 * `utama` dipakai di halaman detail, yang memuat isi tambahan lewat `children`.
 */
export default function ProdukPeraga({ item, balik = false, utama = false, onBahan, children }) {
  const id = useId();
  const jenis = jenisProduk(item.nama_layanan);
  const daftarBahan = item.bahan || [];
  const [bahan, setBahan] = useState(daftarBahan[0]?.nama);
  const [warna, setWarna] = useState(WARNA_JENIS[jenis]);
  const [fotoRusak, setFotoRusak] = useState(false);
  const harga = item.harga_dasar && item.harga_dasar + (daftarBahan.find((b) => b.nama === bahan)?.selisih || 0);
  const adaFoto = item.gambar_url && !fotoRusak;
  const pilihanWarna = FABRIC_COLORS.filter((c) => WARNA_POPULER.includes(c.name) || c.name === WARNA_JENIS[jenis]);
  const Judul = utama ? 'h1' : 'h2';

  const pesanHref = `/pesan?${new URLSearchParams({
    kategori: item.nama_layanan,
    ...(bahan && { bahan }),
    ...(jenis && { warna }),
  })}`;

  return (
    <article aria-labelledby={`${id}-nama`} style={jenis && gayaKain(warna)}
      className="peraga grid gap-6 lg:grid-cols-12 lg:gap-12">
      <div className={`peraga-panggung grid overflow-clip rounded-lg lg:col-span-7 ${balik ? 'lg:order-2' : ''} ${jenis && adaFoto ? 'grid-cols-[3fr_2fr]' : ''}`}>
        {jenis && (
          <div className="peraga-kain baju-panggung relative overflow-clip px-3 sm:px-8">
            <div className="peraga-goyang">
              <Busana jenis={jenis} warna={warna} gantungan viewBox="20 0 360 400" preserveAspectRatio="xMidYMin meet" className="peraga-baju mx-auto h-full w-full" />
            </div>
          </div>
        )}
        {adaFoto && (
          <div className="overflow-clip bg-slate-200">
            <img src={item.gambar_url} alt={`Contoh ${item.nama_layanan}`} loading={utama ? 'eager' : 'lazy'} onError={() => setFotoRusak(true)}
              className="peraga-foto h-full w-full object-cover" />
          </div>
        )}
        {!jenis && !adaFoto && <p className="grid place-items-center bg-slate-100 text-base text-slate-700">Foto belum tersedia</p>}
      </div>

      <div className="peraga-isi min-w-0 lg:col-span-5">
        <Judul id={`${id}-nama`} className={`break-words font-display font-bold leading-[1.15] tracking-tight text-slate-950 ${utama ? 'text-3xl lg:text-5xl' : 'text-2xl lg:text-4xl'}`}>
          {utama ? item.nama_layanan : (
            <Link to={`/layanan/${item.id}`} className="decoration-amber-500 decoration-4 underline-offset-8 hover:underline">{item.nama_layanan}</Link>
          )}
        </Judul>
        {item.deskripsi && <p className={`mt-3 max-w-lg text-base leading-relaxed text-slate-800 ${utama ? '' : 'line-clamp-3'}`}>{item.deskripsi}</p>}

        {harga > 0 && (
          <p className="mt-5 font-display text-4xl font-bold tracking-tight tabular-nums text-slate-950 lg:text-5xl">
            <RupiahBergerak nilai={harga} /><span className="text-lg font-semibold tracking-normal"> /pcs</span>
          </p>
        )}
        <p className="mt-2 text-base font-semibold text-slate-950">
          Minimal {item.minimal_order || 24} pcs{item.estimasi_hari ? `, sekitar ${item.estimasi_hari} hari kerja` : ''}
        </p>

        {daftarBahan.length > 0 && (
          <fieldset className="mt-5">
            <legend className="text-sm font-semibold text-slate-700">Bahan</legend>
            <div className="mt-1.5 grid gap-1.5 sm:grid-cols-2">
              {daftarBahan.map((b) => (
                <label key={b.nama} className="peraga-bahan">
                  <input type="radio" name={`${id}-bahan`} className="sr-only" checked={b.nama === bahan} onChange={() => { setBahan(b.nama); onBahan?.(b.nama); }} />
                  <span className="block font-semibold leading-snug">{b.nama}</span>
                  <span className="block text-sm tabular-nums">{b.selisih > 0 ? `+${formatRupiah(b.selisih)}` : 'Harga dasar'}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {jenis && (
          <fieldset className="mt-4">
            <legend className="text-sm font-semibold text-slate-700">Warna: {warna}</legend>
            <div className="mt-0.5 flex">
              {pilihanWarna.map((c) => (
                <label key={c.name} title={c.name} className="pilih-warna min-w-0 shrink">
                  <input type="radio" name={`${id}-warna`} className="sr-only" checked={c.name === warna} onChange={() => setWarna(c.name)} aria-label={c.name} />
                  <span style={{ backgroundColor: c.hex }} />
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link to={pesanHref} className="tombol tombol-accent tombol-lg">Pesan {item.nama_layanan.split(' ')[0].toLowerCase()}</Link>
          {!utama && (
            <Link to={`/layanan/${item.id}`} className="inline-flex min-h-11 items-center text-base font-semibold text-slate-950 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-950">
              Rincian harga dan ukuran
            </Link>
          )}
          {children}
        </div>
      </div>
    </article>
  );
}
