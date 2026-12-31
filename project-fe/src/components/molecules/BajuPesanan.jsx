import { useEffect, useState } from 'react';
import { jenisProduk } from '../atoms/ikon';
import { gayaKain } from './AdeganLacak';
import Busana from './Busana';

// Tahap gambar menurut status_step: sketsa sampai antrean, potongan kain saat dijahit, digantung saat QC, berlabel saat selesai.
const TAHAP_BAJU = [0, 0, 0, 1, 3, 4];

/** Baju pesanan di papan pola, meja potong, atau gantungan. Mulai dari sketsa begitu `mulai`, lalu berhenti di tahap pesanan. */
export default function BajuPesanan({ order, mulai = true, langsung = false, className = '' }) {
  const tujuan = TAHAP_BAJU[order.status_step] ?? 0;
  const [tahap, setTahap] = useState(() => (langsung || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? tujuan : 0));

  useEffect(() => {
    if (!mulai || tahap === tujuan) return undefined;
    const waktu = setTimeout(() => setTahap(TAHAP_BAJU.find((t) => t > tahap && t <= tujuan) ?? tujuan), 750);
    return () => clearTimeout(waktu);
  }, [mulai, tahap, tujuan]);

  const jenis = jenisProduk(order.kategori_pakaian);
  const kain = gayaKain(order.warna_kain);

  return (
    <div aria-hidden="true" data-baju={order.id} data-tahap-baju={tahap} style={kain} className={`baju-pesanan ${className}`}>
      <Busana jenis={jenis} warna={order.warna_kain} tahap={tahap} gantungan={!jenis || tahap > 1} logo={false} viewBox="-20 -24 440 440" />
      <span className="baju-kain"><i />{kain['--kain-dua'] !== kain['--kain'] && <i />}</span>
    </div>
  );
}
