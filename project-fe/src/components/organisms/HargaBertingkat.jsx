import { useEffect, useRef, useState } from 'react';
import RupiahBergerak from '../atoms/RupiahBergerak';
import { jenisProduk } from '../atoms/ikon';
import { gayaKain } from '../molecules/AdeganLacak';
import Busana from '../molecules/Busana';
import { POTONGAN_KUANTITAS, formatRupiah, hitungEstimasi } from '../../constants/orderOptions';

const PCS_PER_BAJU = 10;

/** Harga per jumlah pesanan. Rel gantungannya makin penuh, lalu berhenti di jumlah terbanyak kecuali pengunjung memilih sendiri. */
export default function HargaBertingkat({ item, pilihan }) {
  const minimal = item.minimal_order || 24;
  const jenjang = [minimal, ...POTONGAN_KUANTITAS.map((t) => t.minPcs).filter((n) => n > minimal).reverse()];
  const akhir = jenjang.length - 1;
  const jenis = jenisProduk(item.nama_layanan);
  const [pilih, setPilih] = useState(0);
  const [otomatis, setOtomatis] = useState(true);
  const [terlihat, setTerlihat] = useState(false);
  const rel = useRef(null);

  useEffect(() => {
    const pengamat = new IntersectionObserver(([e]) => setTerlihat(e.isIntersecting), { threshold: 0.6 });
    if (rel.current) pengamat.observe(rel.current);
    return () => pengamat.disconnect();
  }, []);

  useEffect(() => {
    if (!otomatis || !terlihat || pilih >= akhir) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPilih(akhir);
      return undefined;
    }
    const jeda = setTimeout(() => setPilih(pilih + 1), 1500);
    return () => clearTimeout(jeda);
  }, [otomatis, terlihat, pilih, akhir]);

  const harga = (n) => hitungEstimasi({ produk: item, jenisBahan: pilihan.bahan, jumlahEmblem: 0, totalPcs: n, ...pilihan }).hargaSatuan;
  const normal = harga(1);
  const banyakBaju = (n) => Math.max(1, Math.round(n / PCS_PER_BAJU));
  const tampil = banyakBaju(jenjang[pilih]);
  const adaTambahan = normal > item.harga_dasar + (item.bahan?.find((b) => b.nama === pilihan.bahan)?.selisih || 0);

  return (
    <section aria-labelledby="harga-judul" className="overflow-clip bg-slate-100 py-20 text-slate-950 lg:py-28" style={jenis && gayaKain(pilihan.warna)}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="harga-judul" className="muncul font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]">Makin banyak, makin murah</h2>
        <p className="muncul mt-4 max-w-2xl text-pretty text-base leading-relaxed lg:text-lg">
          Harga per pcs untuk {pilihan.bahan ? `bahan ${pilihan.bahan}` : 'bahan dasar'}{adaTambahan ? ', sudah dengan bordir, sablon, dan tambahan yang Anda pilih' : ''}.
          {jenis && ` Satu baju di rel mewakili ${PCS_PER_BAJU} pcs.`}
        </p>
      </div>

      {jenis && (
        <div ref={rel} aria-hidden="true" className="rak mt-10 lg:mt-12" style={{ '--putar': `${Math.min(56, (tampil - 2) * 4)}deg` }}>
          {Array.from({ length: banyakBaju(jenjang[akhir]) }, (_, j) => (
            <div key={j} className="rak-tempat" data-keluar={j >= tampil || undefined} style={{ '--x': j < tampil ? (j + 0.5) / tampil : 1, '--j': j }}>
              {/* Nama animasinya berselang-seling supaya ayunannya terulang di tiap pilihan. */}
              <div className="rak-ayun" data-genap={pilih % 2 === 0 || undefined}>
                <Busana jenis={jenis} warna={pilihan.warna} tambahan={pilihan.tambahan} logo={pilihan.bordir.includes('dada_kiri')} gantungan viewBox="20 0 360 400" className="rak-baju block w-full" />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <fieldset>
          <legend className="sr-only">Jumlah pesanan</legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {jenjang.map((n, i) => {
              const satuan = harga(n);
              return (
                <label key={n} className="jenjang">
                  <input type="radio" name="jenjang" className="sr-only" checked={i === pilih} onChange={() => { setOtomatis(false); setPilih(i); }} />
                  <span className="block text-base font-semibold">{i ? 'Mulai' : 'Minimal'} {n} pcs</span>
                  <span className="jenjang-harga mt-1 block font-display text-3xl font-bold tracking-tight tabular-nums lg:text-4xl"><RupiahBergerak nilai={satuan} /></span>
                  <span className="mt-2 block text-base tabular-nums">{satuan < normal ? `Total hemat ${formatRupiah((normal - satuan) * n)}` : 'Harga normal per pcs'}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>
    </section>
  );
}
