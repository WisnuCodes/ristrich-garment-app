import Kata from '../atoms/Kata';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IkonProduk, jenisProduk } from '../atoms/ikon';
import RupiahBergerak from '../atoms/RupiahBergerak';
import PitaJumlah from '../molecules/PitaJumlah';
import PratinjauBaju from '../molecules/PratinjauBaju';
import Tenunan from '../molecules/Tenunan';
import { BORDIR_POSISI, formatRupiah, getQtyDiscount, hitungEstimasi } from '../../constants/orderOptions';
import Button from '../atoms/Button';

const TANPA = [];
const PILIHAN = 'flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 text-[15px] text-slate-900 transition-colors hover:bg-slate-100 has-[:checked]:bg-slate-200/70 has-[:checked]:font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-blue-700';

/** Jenis dan warna pakaian dipilih bersama bagian lain di beranda, jadi keduanya datang dari halaman. */
export default function KalkulatorHarga({ daftar, produk, warna, onKategori, gagal, onUlang }) {
  const [bahan, setBahan] = useState(null);
  const [bordir, setBordir] = useState(['dada_kiri']);
  const [jumlah, setJumlah] = useState(50);
  const bahanDipilih = produk?.bahan?.some((b) => b.nama === bahan) ? bahan : produk?.bahan?.[0]?.nama;
  const alihBordir = (id) => setBordir((lama) => (lama.includes(id) ? lama.filter((x) => x !== id) : [...lama, id]));

  const estimasi = hitungEstimasi({
    produk, jenisBahan: bahanDipilih, bordir, jumlahEmblem: 0, sablonJenis: 'tidak', sablonPosisi: [], tambahan: [], totalPcs: jumlah,
  });
  const pesanHref = produk && `/pesan?${new URLSearchParams({
    kategori: produk.nama_layanan,
    ...(bahanDipilih && { bahan: bahanDipilih }),
    ...(bordir.length && { bordir: bordir.join() }),
    // Produk yang tidak punya gambar tidak menampilkan warnanya di sini, jadi warnanya dipilih di formulir.
    ...(jenisProduk(produk.nama_layanan) && { warna }),
  })}`;
  const hemat = -(estimasi?.rincian.find((r) => r.nilai < 0)?.nilai || 0) * jumlah;

  return (
    <section id="estimasi" aria-labelledby="estimasi-title" className="hitung relative z-10 scroll-mt-16 pb-20 pt-28 text-slate-950 lg:pb-28 lg:pt-44">
      <div aria-hidden="true" className="hitung-kain"><Tenunan anyaman="drill" warna="#1e3a5f" className="h-full w-full" /></div>
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_24rem] xl:items-end xl:gap-12">
          <h2 id="estimasi-title" className="kata-gulir font-display text-3xl font-bold tracking-tight text-white lg:text-6xl"><Kata>Hitung perkiraan harga</Kata></h2>
          <p className="muncul text-base leading-relaxed text-white">
            Tarifnya sama dengan formulir pesanan. Sablon dan tambahan lain dipilih nanti di formulir.
          </p>
        </div>

        {gagal ? (
          <p role="alert" className="mt-10 rounded-lg bg-white p-6 text-base text-slate-800">
            Daftar harga belum bisa dimuat.{' '}
            <button type="button" onClick={onUlang} className="min-h-11 font-semibold text-slate-950 underline underline-offset-4">Coba lagi</button>
          </p>
        ) : !produk ? (
          <div aria-busy="true" className="mt-10 h-[40rem] rounded-lg bg-white" />
        ) : (
          <div className="mt-10 grid gap-12 xl:grid-cols-[minmax(0,1fr)_24rem]">
            <div className="min-w-0">
              <fieldset>
                <legend className="sr-only">Jenis pakaian</legend>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {daftar.map(({ id, nama_layanan: nama }) => (
                    <label key={id} className="flex min-h-14 cursor-pointer items-center gap-3 rounded-lg bg-white px-3.5 py-2 text-sm font-semibold leading-snug text-slate-950 transition-colors hover:bg-slate-200 has-[:checked]:bg-amber-500 has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-white">
                      <input type="radio" name="calc-kategori" value={nama} checked={produk.nama_layanan === nama} onChange={() => onKategori(nama)} className="sr-only" />
                      <IkonProduk nama={nama} />
                      {nama}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="hitung-kertas mt-4 rounded-lg bg-white p-4 sm:p-6 lg:p-8">
                <div className="grid gap-8 md:grid-cols-2">
                  <PratinjauBaju kategori={produk.nama_layanan} warna={warna} bordir={bordir} sablon={TANPA} tambahan={TANPA} onTitik={alihBordir} className="self-start" />
                  <div className="space-y-6">
                    <fieldset>
                      <legend className="mb-2 text-base font-bold">Bahan</legend>
                      {(produk.bahan || []).map(({ nama, selisih }) => (
                        <label key={nama} className={PILIHAN}>
                          <input type="radio" name="calc-bahan" value={nama} checked={bahanDipilih === nama} onChange={() => setBahan(nama)} className="centang" />
                          <span className="flex-1">{nama}</span>
                          <span className="tabular-nums">{selisih > 0 ? `+${formatRupiah(selisih)}` : 'harga dasar'}</span>
                        </label>
                      ))}
                    </fieldset>
                    <fieldset>
                      <legend className="mb-2 text-base font-bold">Bordir logo</legend>
                      {BORDIR_POSISI.map((pos) => (
                        <label key={pos.id} className={PILIHAN}>
                          <input type="checkbox" checked={bordir.includes(pos.id)} onChange={() => alihBordir(pos.id)} className="centang" />
                          <span className="flex-1">{pos.label}</span>
                          <span className="tabular-nums">+{formatRupiah(pos.harga)}</span>
                        </label>
                      ))}
                    </fieldset>
                  </div>
                </div>

                <div className="mt-10"><PitaJumlah jumlah={jumlah} onChange={setJumlah} /></div>
              </div>
            </div>

            <aside aria-labelledby="hasil-estimasi-title" className="nota mx-auto w-full max-w-md self-start xl:sticky xl:top-24">
              <span aria-hidden="true" className="nota-celah" />
              <div className="nota-jendela">
                <div className="nota-kertas">
                  <h3 id="hasil-estimasi-title" className="text-base font-bold leading-snug">{produk.nama_layanan}</h3>
                  <dl className="mt-4 text-[15px]">
                    {estimasi.rincian.map((r) => (
                      <div key={r.label} className="nota-baris">
                        <dt>{r.label}</dt>
                        <span aria-hidden="true" className="nota-titik" />
                        <dd className={`tabular-nums font-semibold ${r.nilai < 0 ? 'text-emerald-800' : ''}`}>{formatRupiah(r.nilai)}</dd>
                      </div>
                    ))}
                    <div className="mt-5">
                      <dt className="text-base font-semibold">Harga per pcs</dt>
                      <dd className="font-display text-5xl font-bold leading-tight tracking-tight tabular-nums"><RupiahBergerak nilai={estimasi.hargaSatuan} /></dd>
                    </div>
                    <div className="-mx-6 mt-5 flex items-baseline justify-between gap-4 bg-slate-950 px-6 py-3.5 text-white">
                      <dt className="font-semibold tabular-nums">{jumlah.toLocaleString('id-ID')} pcs</dt>
                      <dd className="font-display text-xl font-bold tabular-nums"><RupiahBergerak nilai={estimasi.total} /></dd>
                    </div>
                  </dl>
                  <div className="flex min-h-[4.5rem] items-center">
                    {hemat > 0
                      ? <p key={getQtyDiscount(jumlah)} className="nota-cap">Hemat {formatRupiah(hemat)}</p>
                      : <p className="text-[15px] text-slate-800">Potongan harga mulai 50 pcs.</p>}
                  </div>
                  <Button as={Link} to={pesanHref} variant="accent" size="lg" className="w-full whitespace-normal">Pesan dengan pilihan ini</Button>
                  <p className="mt-4 text-sm leading-relaxed text-slate-800">Belum termasuk ongkos kirim. Bisa dibayar DP 50% atau langsung lunas setelah memesan.</p>
                </div>
              </div>
              <p aria-live="polite" className="sr-only">{`Harga per pcs ${formatRupiah(estimasi.hargaSatuan)}, total ${formatRupiah(estimasi.total)}`}</p>
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
