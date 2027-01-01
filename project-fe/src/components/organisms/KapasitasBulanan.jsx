const PER_GANTUNGAN = 500;
const BADAN = 'M34 24 12 36 2 66l16 7 6-14v55h52V59l6 14 16-7-10-30-22-12';
const KERAH = 'M34 24 50 42 66 24 60 18H40Z';

const KAPASITAS = [
  { nama: 'Kaos sablon', pcs: 12000, warna: '#1e3a5f', baju: <path d={`${BADAN}Q50 40 34 24Z`} /> },
  { nama: 'Polo bordir', pcs: 6000, warna: '#8f1d2c', baju: <><path d={`${BADAN}Z`} /><path className="kapasitas-rinci" d={`${KERAH}M50 42V64`} /></> },
  { nama: 'Kemeja PDH dan PDL', pcs: 4500, warna: '#94713a', baju: <><path d={`${BADAN}Z`} /><path className="kapasitas-rinci" d={`${KERAH}M50 42V114M30 60h13v14H30zM57 60h13v14H57z`} /></> },
  { nama: 'Jaket dan rompi', pcs: 3500, warna: '#334155', baju: <><path d="M34 22 12 34 2 104l16 3 6-36v43h52V71l6 36 16-3-10-70-22-12Z" /><path className="kapasitas-rinci" d="M34 22 50 38 66 22M50 38V114M24 104h52" /></> },
];

export default function KapasitasBulanan() {
  return (
    <>
      <dl className="mt-10 lg:mt-14">
        {KAPASITAS.map(({ nama, pcs, warna, baju }) => (
          <div key={nama} className="kapasitas">
            <div>
              <dt className="text-base font-semibold text-slate-800 lg:text-lg">{nama}</dt>
              <dd className="font-display text-4xl font-bold tabular-nums leading-tight tracking-tight text-slate-950 lg:text-6xl lg:leading-tight">{pcs.toLocaleString('id-ID')} <span className="text-base font-semibold tracking-normal">pcs</span></dd>
            </div>
            <div aria-hidden="true" className="kapasitas-rel" style={{ color: warna }}>
              {Array.from({ length: pcs / PER_GANTUNGAN }, (_, i) => (
                <svg key={i} viewBox="0 0 100 118" style={{ '--i': i }}><path className="kapasitas-kait" d="M50 18V9q0-5 5-5" />{baju}</svg>
              ))}
            </div>
          </div>
        ))}
      </dl>
      <p className="mx-auto mt-6 max-w-7xl px-4 text-base text-slate-700 sm:px-6 lg:px-8">Satu gantungan mewakili {PER_GANTUNGAN} pcs. Angka perkiraan untuk tiap jenis.</p>
    </>
  );
}
