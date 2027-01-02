import { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import Kata from '../atoms/Kata';
import TautanProduk from '../atoms/TautanProduk';
import RupiahBergerak from '../atoms/RupiahBergerak';
import { jenisProduk } from '../atoms/ikon';
import { gayaKain } from '../molecules/AdeganLacak';
import Busana, { WARNA_JENIS } from '../molecules/Busana';
import Tenunan, { anyamanKain } from '../molecules/Tenunan';
import { FABRIC_COLORS, WARNA_POPULER, formatRupiah } from '../../constants/orderOptions';
import Button from '../atoms/Button';

/** Satu produk yang bahan dan warnanya bisa dicoba. Harga, gambar, dan tautan pesannya mengikuti pilihan itu. */
export default function ProdukPeraga({ item }) {
  const id = useId();
  const jenis = jenisProduk(item.nama_layanan);
  const daftarBahan = item.bahan || [];
  const [bahan, setBahan] = useState(daftarBahan[0]?.nama);
  const [warna, setWarna] = useState(WARNA_JENIS[jenis]);
  const [fotoRusak, setFotoRusak] = useState(false);
  const harga = item.harga_dasar && item.harga_dasar + (daftarBahan.find((b) => b.nama === bahan)?.selisih || 0);
  const pilihanWarna = FABRIC_COLORS.filter((c) => WARNA_POPULER.includes(c.name) || c.name === WARNA_JENIS[jenis]);

  const pesanHref = `/pesan?${new URLSearchParams({
    kategori: item.nama_layanan,
    ...(bahan && { bahan }),
    ...(jenis && { warna }),
  })}`;

  return (
    <article aria-labelledby={`${id}-nama`} style={jenis && gayaKain(warna)} data-produk className="peraga">
      <div className="peraga-panggung">
        {jenis ? (
          <div data-baju className="peraga-goyang">
            <Busana jenis={jenis} warna={warna} gantungan viewBox="20 0 360 400" preserveAspectRatio="xMidYMin meet" className="peraga-baju block h-full w-full" />
          </div>
        ) : item.gambar_url && !fotoRusak ? (
          <img src={item.gambar_url} alt={`Contoh ${item.nama_layanan}`} loading="lazy" onError={() => setFotoRusak(true)} className="h-full w-full object-contain" />
        ) : <p className="grid h-full place-items-center text-base">Foto belum tersedia</p>}
      </div>
      {jenis && <div aria-hidden="true" data-kain className="peraga-lantai"><Tenunan anyaman={anyamanKain(bahan)} warna="var(--kain)" className="peraga-tenun" /></div>}

      <div className="peraga-isi peraga-nama">
        <h2 id={`${id}-nama`} className="break-words font-display text-3xl font-bold leading-[1.1] tracking-tight lg:text-4xl 2xl:text-5xl">
          <TautanProduk item={item} bahan={bahan} warna={warna} className="decoration-amber-500 decoration-4 underline-offset-8 hover:underline"><Kata>{item.nama_layanan}</Kata></TautanProduk>
        </h2>
        {item.deskripsi && <p className="mt-4 line-clamp-3 max-w-lg text-base leading-relaxed">{item.deskripsi}</p>}
        {harga > 0 && (
          <p className="mt-6 whitespace-nowrap font-display text-4xl font-bold tracking-tight tabular-nums lg:text-5xl">
            <span data-harga className="inline-block"><RupiahBergerak nilai={harga} /></span><span className="text-lg font-semibold tracking-normal"> /pcs</span>
          </p>
        )}
        <p className="mt-2 text-base font-semibold">
          Minimal {item.minimal_order || 24} pcs{item.estimasi_hari ? `, sekitar ${item.estimasi_hari} hari kerja` : ''}
        </p>
      </div>

      <div className="peraga-isi peraga-pilihan">
        {daftarBahan.length > 0 && (
          <fieldset className="mb-5">
            <legend className="text-base font-bold">Bahan</legend>
            <div className="mt-2 grid gap-1.5">
              {daftarBahan.map((b) => (
                <label key={b.nama} className="peraga-kartu">
                  <input type="radio" name={`${id}-bahan`} className="sr-only" checked={b.nama === bahan} onChange={() => setBahan(b.nama)} />
                  <span className="font-semibold leading-snug">{b.nama}</span>
                  <span className="shrink-0 text-sm tabular-nums">{b.selisih > 0 ? `+${formatRupiah(b.selisih)}` : 'Harga dasar'}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}

        {jenis && (
          <fieldset className="mb-5">
            <legend className="text-base font-bold">Warna {warna}</legend>
            <div className="-ml-2 mt-0.5 flex">
              {pilihanWarna.map((c) => (
                <label key={c.name} title={c.name} className="pilih-warna min-w-0 shrink">
                  <input type="radio" name={`${id}-warna`} className="sr-only" checked={c.name === warna} onChange={() => setWarna(c.name)} aria-label={c.name} />
                  <span style={{ backgroundColor: c.hex }} />
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <Button as={Link} to={pesanHref} variant="primary" size="lg">Pesan {item.nama_layanan.split(' ')[0].toLowerCase()}</Button>
          <TautanProduk item={item} bahan={bahan} warna={warna} className="inline-flex min-h-11 items-center text-base font-semibold underline decoration-2 underline-offset-4">Rincian harga</TautanProduk>
        </div>
      </div>
    </article>
  );
}
