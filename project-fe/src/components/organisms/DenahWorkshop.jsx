import Kata from '../atoms/Kata';

const LAJUR = [290, 800, 1310];
const larik = (n) => Array.from({ length: n }, (_, i) => i);

const Potong = () => larik(3).map((i) => (
  <g key={i} transform={`translate(-215 ${-165 + i * 116})`}>
    <rect width="430" height="96" rx="4" className="denah-meja" />
    <rect x="14" y="10" width="402" height="76" className="denah-lampu" />
    <path className="denah-kapur" d="M40 74V34q14 14 30-10h34q16 24 30 10v40zM160 74V24h58q-6 20 12 24v26zM256 74V48q12-4 12-24h50v50zM344 74q0-50 22-50t22 50z" />
    <g className="denah-gerak" style={{ '--jauh': '300px' }}><rect x="22" y="-6" width="16" height="108" rx="3" className="denah-besi" /><rect x="14" y="34" width="32" height="26" rx="4" className="denah-besi" /></g>
  </g>
));

const Bordir = () => larik(2).map((i) => (
  <g key={i} transform={`translate(-225 ${-160 + i * 178})`}>
    <rect width="450" height="146" rx="4" className="denah-meja" />
    <rect x="8" y="10" width="434" height="24" rx="3" className="denah-besi" />
    {larik(12).map((k) => (
      <g key={k} transform={`translate(${28 + k * 35.8} 0)`}>
        <rect x="-12" y="26" width="24" height="42" rx="3" className="denah-besi" />
        <circle cx="0" cy="100" r="14.5" className="denah-bingkai" />
        <g className="denah-gerak" style={{ '--jauh': '7px' }}><path d="M-7 94l3 12 3-12 3 12 3-12" className="denah-benang" /></g>
      </g>
    ))}
  </g>
));

const Sablon = () => larik(12).map((i) => (
  <g key={i} transform={`translate(${-222 + (i % 4) * 114} ${-165 + Math.floor(i / 4) * 116})`}>
    <rect width="102" height="98" rx="4" className="denah-meja" />
    <path className="denah-lampu" d="M36 14 14 26l8 22 10-4v42h38V44l10 4 8-22-22-12q-15 12-30 0z" />
    <rect x="30" y="38" width="42" height="42" className="denah-bingkai" />
    <g className="denah-gerak" style={{ '--tegak': '28px' }}><rect x="27" y="38" width="48" height="9" rx="2" className="denah-besi" /></g>
  </g>
));

const Jahit = () => larik(24).map((i) => (
  <g key={i} transform={`translate(${-229 + (i % 6) * 78} ${-172 + Math.floor(i / 6) * 90})`}>
    <circle cx="34" cy="68" r="10" className="denah-kursi" />
    <rect width="68" height="52" rx="3" className="denah-meja" />
    <path className="denah-lampu" d="M6 26h26v20H6z" />
    <path className="denah-besi" d="M14 8h46v32H48V22H14z" />
    <g className="denah-gerak" style={{ '--tegak': '8px' }}><path d="M19 22v12" className="denah-benang" /></g>
  </g>
));

const Obras = () => larik(8).map((i) => (
  <g key={i} transform={`translate(${-222 + (i % 4) * 114} ${-150 + Math.floor(i / 4) * 164})`}>
    <circle cx="51" cy="118" r="13" className="denah-kursi" />
    <rect width="102" height="96" rx="4" className="denah-meja" />
    <rect x="30" y="12" width="56" height="42" rx="4" className="denah-besi" />
    {larik(5).map((k) => <circle key={k} cx={38 + k * 10} cy="22" r="3.6" className="denah-lampu" />)}
    <path d="M10 66l7 12 7-12 7 12 7-12 7 12 7-12 7 12 7-12 7 12 7-12 7 12 5-9" className="denah-benang" />
  </g>
));

const Setrika = () => larik(4).map((i) => (
  <g key={i} transform={`translate(${-222 + (i % 2) * 230} ${-160 + Math.floor(i / 2) * 176})`}>
    <path className="denah-meja" d="M0 6h150q64 10 64 66t-64 66H0z" />
    <path className="denah-lampu" d="M54 28 24 44l12 30 14-6v52h64V68l14 6 12-30-30-16q-28 20-56 0z" />
    <g className="denah-gerak" style={{ '--jauh': '56px' }}><path className="denah-besi" d="M46 58h36q28 4 36 22-8 18-36 22H46z" /></g>
  </g>
));

const STASIUN = [
  { nama: 'Potong kain', jumlah: 3, satuan: 'mesin', mesin: 'End-cutter dan vertical knife, Taiwan', isi: 'Memotong tumpukan kain setebal 15 cm sekaligus, mengikuti pola CAD.', Gambar: Potong },
  { nama: 'Bordir komputer', jumlah: 2, satuan: 'mesin', mesin: 'Tajima 12 kepala, Jepang', isi: 'Dua belas logo dijahit bersamaan di tiap mesin, sampai 1.000 jahitan per menit.', Gambar: Bordir },
  { nama: 'Sablon', jumlah: 12, satuan: 'meja', mesin: 'Meja rel dan oven curing', isi: 'Tinta plastisol, discharge, dan rubber. Hasilnya dipanaskan di oven supaya tidak retak.', Gambar: Sablon },
  { nama: 'Jahit', jumlah: 24, satuan: 'mesin', mesin: 'Juki DDL-8700, Jepang', isi: 'Jahitan lurus dan rapat untuk katun, drill, sampai twill tebal.', Gambar: Jahit },
  { nama: 'Obras', jumlah: 8, satuan: 'mesin', mesin: 'Pegasus 5 benang, Jepang', isi: 'Mengunci tepi kain di bagian dalam baju supaya tidak terurai.', Gambar: Obras },
  { nama: 'Setrika uap', jumlah: 4, satuan: 'stasiun', mesin: 'Steam station dan boiler, Korea', isi: 'Baju disetrika dengan suhu uap terukur, lalu masuk pengemasan.', Gambar: Setrika },
];

/** Denah berisi semua mesin sesuai jumlahnya. Scroll membawa kain dan kamera dari satu stasiun ke stasiun berikutnya. */
export default function DenahWorkshop() {
  return (
    <section id="workshop" aria-labelledby="workshop-judul" className="denah">
      <div className="denah-panggung">
        <div className="denah-teks">
          <h2 id="workshop-judul" className="kata-gulir font-display text-3xl font-bold leading-[1.1] tracking-tight lg:text-[2.75rem]"><Kata>Ikuti kainnya dari meja ke meja</Kata></h2>
          <ol className="denah-daftar">
            {STASIUN.map(({ nama, jumlah, satuan, mesin, isi }, i) => (
              <li key={nama} style={{ '--i': i }}>
                <p className="flex items-baseline gap-3">
                  <span className="denah-angka font-display font-bold tabular-nums">{jumlah}</span>
                  <span className="text-lg font-semibold">{satuan}</span>
                </p>
                <h3 className="mt-1 font-display text-xl font-bold lg:text-2xl">{nama}</h3>
                <p className="mt-2 max-w-sm text-base leading-relaxed">{isi}</p>
                <p className="mt-2 text-base font-semibold text-amber-300">{mesin}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="denah-jendela">
          <div className="denah-lantai">
            <svg viewBox="0 0 1600 920" role="img" aria-label="Gambar enam stasiun kerja dan jalur kain di antaranya" className="block h-full w-full">
              <defs>
                <mask id="denah-jejak" maskUnits="userSpaceOnUse" x="-20" y="0" width="1640" height="920"><path className="denah-tempuh" pathLength="1" d="M0 440H1530Q1570 440 1570 480V840Q1570 880 1530 880H0" /></mask>
              </defs>
              <path className="denah-jalur" d="M0 440H1530Q1570 440 1570 480V840Q1570 880 1530 880H0" />
              <path className="denah-jahitan" mask="url(#denah-jejak)" d="M0 440H1530Q1570 440 1570 480V840Q1570 880 1530 880H0" />
              {STASIUN.map(({ nama, Gambar }, i) => (
                <g key={nama} className="denah-stasiun" style={{ '--i': i }} transform={`translate(${i < 3 ? LAJUR[i] : LAJUR[5 - i]} ${i < 3 ? 222 : 670})`}><Gambar /></g>
              ))}
              <g className="denah-kereta"><rect x="-34" y="-22" width="68" height="44" rx="5" /><path d="M-24-10H24M-24 0H24M-24 10H24" /></g>
            </svg>
          </div>
        </div>
      </div>
      <p className="denah-catatan">Jumlah mesin sesuai gambar. Letaknya disederhanakan.</p>
    </section>
  );
}
