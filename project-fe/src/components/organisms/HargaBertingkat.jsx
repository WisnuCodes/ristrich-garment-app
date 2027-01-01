import { useEffect, useRef, useState } from 'react';
import Kata from '../atoms/Kata';
import RupiahBergerak from '../atoms/RupiahBergerak';
import { jenisProduk } from '../atoms/ikon';
import RakBaju from '../molecules/RakBaju';
import { POTONGAN_KUANTITAS, formatRupiah, hitungEstimasi } from '../../constants/orderOptions';
import './rinci.css';

/** Harga per jumlah pesanan. Rel gantungannya makin penuh, lalu berhenti di jumlah terbanyak kecuali pengunjung memilih sendiri. */
export default function HargaBertingkat({ item, pilihan }) {
  const minimal = item.minimal_order || 24;
  const jenjang = [minimal, ...POTONGAN_KUANTITAS.map((t) => t.minPcs).filter((n) => n > minimal).reverse()];
  const akhir = jenjang.length - 1;
  const jenis = jenisProduk(item.nama_layanan);
  const [pilih, setPilih] = useState(0);
  const [otomatis, setOtomatis] = useState(true);
  const [terlihat, setTerlihat] = useState(false);
  const [dimainkan, setDimainkan] = useState(false);
  const rel = useRef(null);

  useEffect(() => {
    const pengamat = new IntersectionObserver(([e]) => setTerlihat(e.isIntersecting), { threshold: 0.6 });
    if (rel.current) pengamat.observe(rel.current);
    return () => pengamat.disconnect();
  }, []);

  useEffect(() => {
    if (!otomatis || !terlihat || dimainkan || pilih >= akhir) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPilih(akhir);
      return undefined;
    }
    const jeda = setTimeout(() => setPilih(pilih + 1), 2000);
    return () => clearTimeout(jeda);
  }, [otomatis, terlihat, dimainkan, pilih, akhir]);

  const harga = (n) => hitungEstimasi({ produk: item, jenisBahan: pilihan.bahan, jumlahEmblem: 0, totalPcs: n, ...pilihan }).hargaSatuan;
  const normal = harga(1);
  const adaTambahan = normal > item.harga_dasar + (item.bahan?.find((b) => b.nama === pilihan.bahan)?.selisih || 0);

  return (
    <section aria-labelledby="harga-judul" className="overflow-clip bg-slate-100 py-20 text-slate-950 lg:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="harga-judul" className="kata-gulir font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]"><Kata>Makin banyak, makin murah</Kata></h2>
        <p className="muncul mt-4 max-w-2xl text-pretty text-base leading-relaxed lg:text-lg">
          Harga per pcs untuk {pilihan.bahan ? `bahan ${pilihan.bahan}` : 'bahan dasar'}{adaTambahan ? ', sudah dengan bordir, sablon, dan tambahan yang Anda pilih' : ''}.
          {jenis && ' Jumlah baju di rel sama dengan jumlah pesanannya, dan bisa Anda geser.'}
        </p>
      </div>

      {jenis && (
        <div ref={rel} className="mt-10 lg:mt-12">
          <RakBaju jumlah={jenjang[pilih]} jenis={jenis} warna={pilihan.warna} tambahan={pilihan.tambahan} logo={pilihan.bordir.includes('dada_kiri')} onMain={setDimainkan} />
        </div>
      )}

      <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
        <fieldset>
          <legend className="sr-only">Jumlah pesanan</legend>
          <div className="jenjang-papan" style={{ '--n': jenjang.length, '--pilih': pilih }}>
            {jenjang.map((n, i) => {
              const satuan = harga(n);
              return (
                <label key={n} className="jenjang">
                  <input type="radio" name="jenjang" className="sr-only" checked={i === pilih} onClick={() => setOtomatis(false)} onChange={() => setPilih(i)} />
                  <span className="block text-base font-semibold">{i ? 'Mulai' : 'Minimal'} {n} pcs</span>
                  <span className="jenjang-harga block font-display text-2xl sm:text-3xl lg:mt-1 font-bold tracking-tight tabular-nums lg:text-4xl"><RupiahBergerak nilai={satuan} /></span>
                  <span className="block text-sm tabular-nums sm:text-base lg:mt-2">{satuan < normal ? `Total hemat ${formatRupiah((normal - satuan) * n)}` : 'Harga normal per pcs'}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      </div>
    </section>
  );
}
