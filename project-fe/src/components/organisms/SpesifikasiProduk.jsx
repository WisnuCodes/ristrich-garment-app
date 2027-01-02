import { useState } from 'react';
import { Link } from 'react-router-dom';
import Kata from '../atoms/Kata';
import RupiahBergerak from '../atoms/RupiahBergerak';
import { IkonWhatsApp, jenisProduk } from '../atoms/ikon';
import { gayaKain } from '../molecules/AdeganLacak';
import BagikanTautan from '../molecules/BagikanTautan';
import GambarLetak from '../molecules/GambarLetak';
import Pilihan from '../molecules/Pilihan';
import { BajuCelup, LantaiKain, useSebelumnya } from '../molecules/PanggungBaju';
import RincianHarga from '../molecules/RincianHarga';
import Tenunan, { anyamanKain } from '../molecules/Tenunan';
import {
  BORDIR_POSISI, FABRIC_COLORS, HARGA_EMBLEM, SABLON_JENIS, SABLON_POSISI, formatRupiah, hitungEstimasi, tambahanProduk,
} from '../../constants/orderOptions';
import { waLink } from '../../constants/kontak';
import Button from '../atoms/Button';

const alih = (daftar, id) => (daftar.includes(id) ? daftar.filter((x) => x !== id) : [...daftar, id]);
const tambah = (harga) => (harga > 0 ? `+${formatRupiah(harga)}` : 'Tanpa biaya');

function Kelompok({ judul, keterangan, children }) {
  return (
    <fieldset className="mt-9">
      <legend className="font-display text-xl font-bold tracking-tight text-slate-950">{judul}</legend>
      {keterangan && <p className="mt-1 text-base text-slate-700">{keterangan}</p>}
      <div className="rinci-opsi mt-3">{children}</div>
    </fieldset>
  );
}

/** Semua pilihan berharga satu produk. Baju, harga, dan tautan pesannya mengikuti; `pilihan` dipegang halaman karena harga bertingkat ikut memakainya. */
export default function SpesifikasiProduk({ item, pilihan, onUbah, mulus }) {
  const { bahan, warna, bordir, sablonJenis, sablonPosisi, tambahan } = pilihan;
  const jenis = jenisProduk(item.nama_layanan);
  const [sisi, setSisi] = useState(jenis ? 'Depan' : 'Foto');
  const [fotoRusak, setFotoRusak] = useState(false);
  const adaFoto = item.gambar_url && !fotoRusak;
  const minimal = item.minimal_order || 24;
  const estimasi = hitungEstimasi({ produk: item, jenisBahan: bahan, bordir, jumlahEmblem: 0, sablonJenis, sablonPosisi, tambahan, totalPcs: minimal });
  const [hargaLama] = useSebelumnya(estimasi?.hargaSatuan);
  const selisih = hargaLama ? estimasi.hargaSatuan - hargaLama : 0;
  const sablonAktif = sablonJenis !== 'tidak' && sablonPosisi.length > 0;

  const ubahBordir = (id) => {
    onUbah({ bordir: alih(bordir, id) });
    if (jenis && !bordir.includes(id)) setSisi(id === 'punggung' ? 'Belakang' : 'Depan');
  };
  const ubahPosisi = (id) => {
    onUbah({ sablonPosisi: alih(sablonPosisi, id) });
    if (jenis && !sablonPosisi.includes(id)) setSisi(id === 'belakang' ? 'Belakang' : 'Depan');
  };

  const pesanHref = `/pesan?${new URLSearchParams({
    kategori: item.nama_layanan,
    ...(bahan && { bahan }),
    ...(jenis && { warna }),
    ...(bordir.length && { bordir: bordir.join() }),
    ...(sablonAktif && { sablon: sablonJenis, posisi: sablonPosisi.join() }),
    ...(tambahan.length && { tambahan: tambahan.join() }),
  })}`;

  return (
    <div className="spek rinci" data-mulus={mulus || undefined} style={jenis && gayaKain(warna)}>
      <div className="spek-kiri">
        <div className="spek-panggung">
          {jenis && <LantaiKain bahan={bahan} data-kain-utama />}
          {sisi === 'Foto' ? (
            adaFoto
              ? <img src={item.gambar_url} alt={`Contoh ${item.nama_layanan}`} onError={() => { setFotoRusak(true); if (jenis) setSisi('Depan'); }} className="spek-foto h-full w-full object-cover" />
              : <p className="grid h-full place-items-center text-base text-slate-700">Foto belum tersedia</p>
          ) : (
            <div className="rinci-gantung">
              <div key={sisi} data-baju-utama={item.id} className="spek-balik">
                <BajuCelup jenis={jenis} kategori={item.nama_layanan} warna={warna} belakang={sisi === 'Belakang'} bordir={bordir}
                  sablon={sablonAktif ? sablonPosisi : []} tambahan={tambahan} onTitik={ubahBordir} />
              </div>
            </div>
          )}
          {jenis && sisi !== 'Foto' && <p key={bahan} className="spek-bahan">{bahan}</p>}
          {jenis && sisi !== 'Foto' && estimasi && (
            <section aria-labelledby="label-judul" data-ayun={estimasi.rincian.length % 2} className="spek-label">
              <div className="rinci-tag">
                <h2 id="label-judul" className="font-display text-lg font-bold">Rincian per pcs</h2>
                <RincianHarga baris={estimasi.rincian} />
                {estimasi.rincian.length > 1 && <p className="rinci-total tabular-nums"><span>Jumlah</span><RupiahBergerak nilai={estimasi.hargaSatuan} /></p>}
              </div>
            </section>
          )}
          {jenis && (
            <div role="group" aria-label="Tampilan gambar" className="spek-sisi">
              {['Depan', 'Belakang', ...(adaFoto ? ['Foto'] : [])].map((s) => (
                <button key={s} type="button" aria-pressed={sisi === s} onClick={() => setSisi(s)}>{s}</button>
              ))}
            </div>
          )}
        </div>
        <div className="spek-bayar">
          {estimasi && (
            <p className="min-w-0">
              <span className="relative block w-max font-display text-2xl font-bold leading-tight tracking-tight tabular-nums lg:text-4xl"><span data-harga-utama className="inline-block"><RupiahBergerak nilai={estimasi.hargaSatuan} /></span>
                {selisih !== 0 && <span key={estimasi.hargaSatuan} aria-hidden="true" className="rinci-selisih">{selisih > 0 ? '+' : '−'}{formatRupiah(Math.abs(selisih))}</span>}</span>
              <span className="block text-sm tabular-nums text-slate-300 lg:text-base">per pcs, untuk {minimal} pcs</span>
            </p>
          )}
          <Button as={Link} to={pesanHref} variant="accent" size="lg" className="shrink-0">Pesan {item.nama_layanan.split(' ')[0].toLowerCase()}</Button>
        </div>
      </div>

      <div className="spek-isi">
        <nav aria-label="Lokasi halaman" className="mb-3">
          <ol className="flex flex-wrap items-center gap-x-2 text-sm text-slate-700">
            <li><Link to="/layanan" className="inline-flex min-h-11 items-center underline-offset-4 hover:text-slate-950 hover:underline">Produk &amp; Harga</Link></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="font-semibold text-slate-950">{item.nama_layanan}</li>
          </ol>
        </nav>
        <h1 className="kata-muat break-words font-display text-3xl font-bold leading-[1.1] tracking-tight text-slate-950 lg:text-[2.75rem]"><Kata>{item.nama_layanan}</Kata></h1>
        {item.deskripsi && <p className="mt-3 max-w-lg text-base leading-relaxed text-slate-800">{item.deskripsi}</p>}
        <dl className="rinci-fakta">
          {[['Minimal pesan', `${minimal} pcs`], item.estimasi_hari && ['Pengerjaan', `sekitar ${item.estimasi_hari} hari kerja`]].filter(Boolean).map(([nama, isi]) => (
            <div key={nama}>
              <dt className="text-sm text-slate-700">{nama}</dt>
              <dd className="text-lg font-semibold tabular-nums text-slate-950">{isi}</dd>
            </div>
          ))}
        </dl>

        {item.bahan?.length > 0 && (
          <Kelompok judul="Bahan">
            {item.bahan.map((b) => (
              <Pilihan key={b.nama} type="radio" name="spek-bahan" checked={b.nama === bahan} onChange={() => { onUbah({ bahan: b.nama }); if (jenis && sisi === 'Foto') setSisi('Depan'); }}
                label={b.nama} harga={b.selisih > 0 ? tambah(b.selisih) : 'Harga dasar'}
                awal={<Tenunan anyaman={anyamanKain(b.nama)} warna="var(--kain, #cbd5e1)" className="rinci-awal rinci-contoh" />} />
            ))}
          </Kelompok>
        )}

        {jenis && (
          <fieldset className="mt-9">
            <legend className="font-display text-xl font-bold tracking-tight text-slate-950">Warna <span key={warna} className="spek-muncul inline-block font-medium text-slate-700">{warna}</span></legend>
            <div className="pilih-warna-banyak mt-2 flex flex-wrap">
              {FABRIC_COLORS.map((c) => (
                <label key={c.name} title={c.name} className="pilih-warna">
                  <input type="radio" name="spek-warna" className="sr-only" checked={c.name === warna} onChange={() => { onUbah({ warna: c.name }); if (sisi === 'Foto') setSisi('Depan'); }} aria-label={c.name} />
                  <span style={{ backgroundColor: c.hex }} />
                </label>
              ))}
            </div>
          </fieldset>
        )}

        <Kelompok judul="Bordir logo" keterangan={jenis && 'Bisa juga ketuk titik di gambar baju.'}>
          {BORDIR_POSISI.map((p) => (
            <Pilihan key={p.id} checked={bordir.includes(p.id)} onChange={() => ubahBordir(p.id)} label={p.label} harga={tambah(p.harga)} awal={<GambarLetak id={p.id} />} />
          ))}
        </Kelompok>

        <Kelompok judul="Sablon">
          {SABLON_JENIS.map((s) => (
            <Pilihan key={s.id} type="radio" name="spek-sablon" checked={sablonJenis === s.id}
              onChange={() => { onUbah({ sablonJenis: s.id, sablonPosisi: s.id !== 'tidak' && !sablonPosisi.length ? ['depan'] : sablonPosisi }); }}
              label={s.label} harga={s.harga > 0 ? `${tambah(s.harga)} per titik` : tambah(0)} />
          ))}
        </Kelompok>
        {sablonJenis !== 'tidak' && (
          <fieldset className="spek-muncul mt-4">
            <legend className="text-base font-semibold text-slate-950">Letak sablon</legend>
            <div className="rinci-opsi rinci-letak mt-2">
              {SABLON_POSISI.map((p) => <Pilihan key={p.id} checked={sablonPosisi.includes(p.id)} onChange={() => ubahPosisi(p.id)} label={p.label} awal={<GambarLetak id={p.id} />} />)}
            </div>
          </fieldset>
        )}

        {tambahanProduk(item).length > 0 && (
          <Kelompok judul="Tambahan">
            {tambahanProduk(item).map((t) => (
              <Pilihan key={t.id} checked={tambahan.includes(t.id)} onChange={() => onUbah({ tambahan: alih(tambahan, t.id) })} label={t.label} harga={tambah(t.harga)} />
            ))}
          </Kelompok>
        )}

        {estimasi && (
          <div className="mt-9">
            <div className="spek-rincian-hp">
              <h2 id="rincian-judul" className="font-display text-xl font-bold tracking-tight text-slate-950">Rincian per pcs</h2>
              <RincianHarga baris={estimasi.rincian} />
            </div>
            <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-700">
              Emblem tempel {formatRupiah(HARGA_EMBLEM)} per buah, jumlahnya diisi di formulir. Ini perkiraan, harga final dikirim admin setelah desain dicek.
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
          <a href={waLink(`Halo CV Ristrich Garment, saya mau tanya soal ${item.nama_layanan}.`)} target="_blank" rel="noopener noreferrer" className="tombol tombol-secondary tombol-lg gap-2">
            <IkonWhatsApp sx={{ fontSize: 20 }} aria-hidden="true" /> Tanya via WhatsApp
          </a>
          <BagikanTautan jenis="produk" id={item.id} judul={item.nama_layanan} />
        </div>
      </div>
      <p aria-live="polite" className="sr-only">{estimasi && `Harga per pcs ${formatRupiah(estimasi.hargaSatuan)}`}</p>
    </div>
  );
}
