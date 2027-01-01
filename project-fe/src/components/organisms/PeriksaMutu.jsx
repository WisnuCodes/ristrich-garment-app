import Tenunan from '../molecules/Tenunan';

/** Satu helai benang yang bolak-balik mengisi lingkaran, seperti jahitan satin mesin bordir. */
const SATIN = Array.from({ length: 85 }, (_, i) => {
  const y = -84 + i * 2;
  const x = Math.sqrt(Math.max(0, 84 ** 2 - y ** 2));
  return `${i % 2 ? x : -x} ${y}`;
}).join('L');

const PERIKSA = [
  {
    judul: 'Kain, sebelum dipotong', isi: 'Bahan diperiksa selagi masih lembaran, sebelum masuk ke meja potong.', anyaman: 'drill', warna: '#a98a5b',
    gambar: <>
      <path className="mutu-kapur" pathLength="1" d="M-120 130V-40Q-70-30-62-120H-20Q0-84 20-120H62Q70-30 120-40V130Z" />
      <path className="mutu-kapur" pathLength="1" d="M0-60V96M-14-40 0-60 14-40M-14 76 0 96 14 76" />
    </>,
  },
  {
    judul: 'Logo, setelah bordir atau sablon', isi: 'Kerapian bordir dan sablon diperiksa pada setiap baju.', anyaman: 'pique', warna: '#1e3a5f',
    gambar: <>
      <circle r="100" className="mutu-tepi" />
      <path className="mutu-satin" pathLength="1" d={`M${SATIN}`} />
      <path className="mutu-huruf" pathLength="1" d="M-26 46V-46H8Q34-46 34-20T8 6H-26M6 6 36 46" />
    </>,
  },
  {
    judul: 'Jahitan, sebelum dikemas', isi: 'Kelayakan jahitannya diuji sekali lagi setelah baju selesai.', anyaman: 'drill', warna: '#7f1d1d',
    gambar: <>
      <path className="mutu-lipat" d="M-12-300H12V300H-12Z" />
      <path className="mutu-jelujur" d="M-24-300V300" /><path className="mutu-jelujur" d="M24-300V300" />
    </>,
  },
];

export default function PeriksaMutu() {
  return (
    <ol className="mutu">
      {PERIKSA.map(({ judul, isi, anyaman, warna, gambar }, i) => (
        <li key={judul} className="mutu-kolom" style={{ '--i': i }}>
          <div className="mutu-kain" aria-hidden="true">
            <Tenunan anyaman={anyaman} warna={warna} className="absolute inset-0 h-full w-full" />
            <svg viewBox="-200 -200 400 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">{gambar}</svg>
            <span className="mutu-lolos">Lolos</span>
          </div>
          <div className="mutu-teks">
            <h3 className="font-display text-xl font-bold tracking-tight lg:text-2xl">{judul}</h3>
            <p className="mt-2 max-w-md text-base leading-relaxed text-slate-200">{isi}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
