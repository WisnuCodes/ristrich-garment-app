const BADAN_KECIL = 'M12 6 5 9l-3 9 5 1 1-4v14h16V15l1 4 5-1-3-9-7-3q-4 4-8 0Z';
const LETAK = { dada_kiri: [20, 14], dada_kanan: [12, 14], lengan_kiri: [26.5, 14], lengan_kanan: [5.5, 14], punggung: [16, 15, 9], depan: [16, 19, 8], belakang: [16, 16, 9], lengan: [26.5, 14] };

/** Letak bordir atau sablon di baju. Kiri dan kanan mengikuti pemakainya, sama dengan gambar besarnya. */
export default function GambarLetak({ id }) {
  const [x, y, lebar = 4.5] = LETAK[id];
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className="rinci-awal" fill="none">
      <path d={BADAN_KECIL} stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <rect x={x - lebar / 2} y={y - 2.25} width={lebar} height="4.5" rx="1" fill="#f59e0b" stroke="#78350f" strokeWidth=".75" />
    </svg>
  );
}
