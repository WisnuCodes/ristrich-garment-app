import { useState } from 'react';
import { Link } from 'react-router-dom';
import { IkonProduk } from '../atoms/ikon';
import RupiahBergerak from '../atoms/RupiahBergerak';
import PratinjauBaju from '../molecules/PratinjauBaju';
import { BORDIR_POSISI, formatRupiah, hitungEstimasi } from '../../constants/orderOptions';

const QTY_MIN = 24;
const QTY_MAX = 1000;
const TANPA = [];

/** Jenis dan warna pakaian dipilih bersama bagian lain di beranda, jadi keduanya datang dari halaman. */
export default function KalkulatorHarga({ daftar, produk, warna, onKategori, gagal, onUlang, pesanHref }) {
  const [bahan, setBahan] = useState(null);
  const [bordir, setBordir] = useState(['dada_kiri']);
  const [jumlah, setJumlah] = useState(50);
  const [jumlahKetik, setJumlahKetik] = useState('50');
  const bahanDipilih = produk?.bahan?.some((b) => b.nama === bahan) ? bahan : produk?.bahan?.[0]?.nama;

  const ketikJumlah = (teks) => {
    setJumlahKetik(teks);
    const n = parseInt(teks, 10);
    if (!Number.isNaN(n)) setJumlah(Math.min(QTY_MAX, Math.max(QTY_MIN, n)));
  };

  const estimasi = hitungEstimasi({
    produk, jenisBahan: bahanDipilih, bordir, jumlahEmblem: 0, sablonJenis: 'tidak', sablonPosisi: [], tambahan: [], totalPcs: jumlah,
  });

  return (
    <section id="estimasi" aria-labelledby="estimasi-title" className="scroll-mt-16 bg-slate-100 py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="estimasi-title" className="muncul font-display text-3xl font-bold tracking-tight text-slate-950 lg:text-5xl">Hitung perkiraan harga</h2>
        <p className="muncul mt-4 max-w-xl text-base leading-relaxed text-slate-700">
          Tarifnya sama dengan formulir pesanan. Sablon, emblem, dan tambahan lain dipilih nanti di formulir.
        </p>

        {gagal ? (
          <p role="alert" className="mt-8 rounded-lg bg-white p-6 text-sm text-slate-700">
            Daftar harga belum bisa dimuat.{" "}
            <button type="button" onClick={onUlang} className="min-h-[44px] font-semibold text-slate-950 underline underline-offset-4">
              Coba lagi
            </button>
          </p>
        ) : !produk ? (
          <div aria-busy="true" className="mt-8 h-[36rem] rounded-lg bg-white" />
        ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:gap-12">
          <div className="space-y-8 min-w-0">
            <fieldset>
              <legend className="text-sm font-semibold text-slate-900 mb-3">
                Jenis pakaian
              </legend>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {daftar.map(({ id, nama_layanan: kat }) => (
                  <label
                    key={id}
                    className={`flex items-center gap-2.5 min-h-[56px] px-3.5 py-2 rounded-lg text-sm font-semibold leading-snug cursor-pointer transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-amber-600 ${
                      produk.nama_layanan === kat
                        ? "bg-slate-900 text-white"
                        : "bg-white text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    <input
                      type="radio"
                      name="calc-kategori"
                      value={kat}
                      checked={produk.nama_layanan === kat}
                      onChange={() => onKategori(kat)}
                      className="sr-only"
                    />
                    <IkonProduk nama={kat} />
                    {kat}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="grid gap-8 sm:grid-cols-2">
              <fieldset>
                <legend className="text-sm font-semibold text-slate-900 mb-3">
                  Bahan
                </legend>
                <div className="space-y-1">
                  {(produk.bahan || []).map(
                    ({ nama, selisih }) => (
                      <label
                        key={nama}
                        className="flex items-center gap-3 min-h-[44px] px-2 -mx-2 rounded-md cursor-pointer hover:bg-slate-200/60"
                      >
                        <input
                          type="radio"
                          name="calc-bahan"
                          value={nama}
                          checked={bahanDipilih === nama}
                          onChange={() => setBahan(nama)}
                          className="w-4 h-4 accent-slate-900 cursor-pointer"
                        />
                        <span className="flex-1 text-sm text-slate-800">
                          {nama}
                        </span>
                        <span className="text-sm text-slate-600 tabular-nums">
                          {selisih > 0 ? `+${formatRupiah(selisih)}` : "harga dasar"}
                        </span>
                      </label>
                    ),
                  )}
                </div>
              </fieldset>

              <fieldset>
                <legend className="text-sm font-semibold text-slate-900 mb-3">
                  Bordir logo
                </legend>
                <div className="space-y-1">
                  {BORDIR_POSISI.map((pos) => (
                    <label
                      key={pos.id}
                      className="flex items-center gap-3 min-h-[44px] px-2 -mx-2 rounded-md cursor-pointer hover:bg-slate-200/60"
                    >
                      <input
                        type="checkbox"
                        checked={bordir.includes(pos.id)}
                        onChange={() =>
                          setBordir((prev) =>
                            prev.includes(pos.id)
                              ? prev.filter((x) => x !== pos.id)
                              : [...prev, pos.id],
                          )
                        }
                        className="w-4 h-4 accent-slate-900 cursor-pointer"
                      />
                      <span className="flex-1 text-sm text-slate-800">
                        {pos.label}
                      </span>
                      <span className="text-sm text-slate-600 tabular-nums">
                        +{formatRupiah(pos.harga)}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <div>
              <div className="flex items-end justify-between gap-4 mb-3">
                <label
                  htmlFor="calc-qty"
                  className="text-sm font-semibold text-slate-900"
                >
                  Jumlah pesanan
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="calc-qty"
                    type="number"
                    inputMode="numeric"
                    min={QTY_MIN}
                    max={QTY_MAX}
                    value={jumlahKetik}
                    onChange={(e) => ketikJumlah(e.target.value)}
                    onBlur={() => setJumlahKetik(String(jumlah))}
                    className="w-24 min-h-[44px] px-3 rounded-lg bg-white text-right text-base font-bold text-slate-950 tabular-nums focus:outline focus:outline-2 focus:outline-amber-600"
                  />
                  <span className="text-sm text-slate-600">pcs</span>
                </div>
              </div>
              <input
                type="range"
                aria-label="Geser jumlah pesanan"
                min={QTY_MIN}
                max={QTY_MAX}
                step={1}
                value={jumlah}
                onChange={(e) => ketikJumlah(e.target.value)}
                className="w-full h-11 accent-slate-900 cursor-pointer"
              />
              <p className="text-sm text-slate-600 mt-1">
                Potongan 4% mulai 50 pcs, 8% mulai 100 pcs, dan 12% mulai 200
                pcs. Minimal {QTY_MIN} pcs per desain.
              </p>
            </div>
          </div>

          <aside
            aria-labelledby="hasil-estimasi-title"
            aria-live="polite"
            className="self-start lg:sticky lg:top-24 rounded-lg bg-white p-5 sm:p-6"
          >
            <PratinjauBaju kategori={produk.nama_layanan} warna={warna} bordir={bordir} sablon={TANPA} tambahan={TANPA} className="mx-auto mb-5 max-w-[15rem]" />
            <h3 id="hasil-estimasi-title" className="text-sm font-semibold text-slate-600">
              Perkiraan per pcs
            </h3>
            <p className="text-4xl font-black text-slate-950 tracking-tight tabular-nums mt-1 font-display">
              <RupiahBergerak nilai={estimasi.hargaSatuan} />
            </p>

            <dl className="mt-6 space-y-2.5 text-sm">
              {estimasi.rincian.map((r) => (
                <div key={r.label} className="flex justify-between gap-4">
                  <dt className="text-slate-600">{r.label}</dt>
                  <dd className={`tabular-nums font-semibold ${r.nilai < 0 ? "text-emerald-700" : "text-slate-900"}`}>
                    {formatRupiah(r.nilai)}
                  </dd>
                </div>
              ))}
              <div className="flex justify-between gap-4 pt-4 mt-4 border-t-2 border-slate-200">
                <dt className="font-semibold text-slate-900">
                  Total <span className="tabular-nums">{jumlah}</span> pcs
                </dt>
                <dd className="text-lg font-black text-slate-950 tabular-nums">
                  <RupiahBergerak nilai={estimasi.total} />
                </dd>
              </div>
            </dl>

            <Link
              to={pesanHref}
              className="tombol tombol-primary tombol-lg mt-6 w-full whitespace-normal"
            >
              Pesan dengan pilihan ini
            </Link>
            <p className="text-sm text-slate-600 mt-4 leading-relaxed">
              Ini perkiraan. Harga final dikirim admin setelah desain dan
              ukuran dicek.
            </p>
          </aside>
        </div>
        )}
      </div>
    </section>
  );
}
