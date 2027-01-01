/** Gambar isometrik: x ke kanan bawah, y ke kiri bawah, z ke atas. Satu satuan kira-kira 2,5 cm. */
const COS = 0.866;
export const iso = (x, y, z = 0) => [Math.round((x - y) * COS * 10) / 10, Math.round(((x + y) / 2 - z) * 10) / 10];
const jalur = (...titik) => `M${titik.map((t) => iso(...t).join(' ')).join('L')}Z`;
const larik = (n) => Array.from({ length: n }, (_, i) => i);

/** Warna bidang atas, kiri, dan kanan. */
const NADA = {
  krem: ['#fbf6ea', '#dccfb2', '#c2b28e'],
  kayu: ['#e8c596', '#cb9d67', '#ad7f4e'],
  gelap: ['#475569', '#1e293b', '#0f172a'],
  logam: ['#f1f5f9', '#b6c2d1', '#8c9cb1'],
  merah: ['#ef4444', '#b91c1c', '#991b1b'],
  kain: ['var(--kain-a)', 'var(--kain-b)', 'var(--kain-c)'],
};

export function Taruh({ x = 0, y = 0, z = 0, children, ...sisa }) {
  return <g transform={`translate(${iso(x, y, z).join(' ')})`} {...sisa}>{children}</g>;
}

export function Balok({ x = 0, y = 0, z = 0, p, l, t, nada = 'krem' }) {
  const [atas, kiri, kanan] = NADA[nada];
  const [a, b, c] = [x + p, y + l, z + t];
  return (
    <g className={nada === 'kain' ? 'denah-kain' : undefined}>
      <path fill={kiri} d={jalur([x, b, z], [a, b, z], [a, b, c], [x, b, c])} />
      <path fill={kanan} d={jalur([a, y, z], [a, b, z], [a, b, c], [a, y, c])} />
      <path fill={atas} d={jalur([x, y, c], [a, y, c], [a, b, c], [x, b, c])} />
    </g>
  );
}

/** Gambar datar biasa yang direbahkan di bidang atas. */
export function Rebah({ x = 0, y = 0, z = 0, skala = 1, children }) {
  const [e, f] = iso(x, y, z);
  return <g transform={`matrix(${COS * skala} ${0.5 * skala} ${-COS * skala} ${0.5 * skala} ${e} ${f})`}>{children}</g>;
}

const BAJU = 'M22 0 0 12 8 34 18 30V72H56V30L66 34 74 12 52 0Q37 12 22 0Z';
const HURUF = 'M-7-5-3.500 5 0-4 3.500 5 7-5';

function Kaos({ x, y, z, skala = 1 }) {
  return (
    <g className="denah-kain">
      <Rebah x={x} y={y} z={z} skala={skala}><path d={BAJU} fill="var(--kain-c)" /></Rebah>
      <Rebah x={x} y={y} z={z + 3} skala={skala}><path d={BAJU} fill="var(--kain-a)" /></Rebah>
    </g>
  );
}

function Meja({ p, l, t = 32 }) {
  const kaki = [[4, 4], [p - 4, 4], [4, l - 4], [p - 4, l - 4]].map(([x, y]) => `M${iso(x, y).join(' ')}V${iso(x, y, t)[1]}`).join('');
  return (
    <>
      <path d={jalur([6, 6], [p + 16, 6], [p + 16, l + 6], [6, l + 6])} fill="#8a7a55" fillOpacity=".28" />
      <path d={kaki} stroke="#64748b" strokeWidth="4" />
      <Balok z={t - 6} p={p} l={l} t={6} />
    </>
  );
}

function Bangku({ x, y }) {
  const [a, b] = iso(x, y);
  return (
    <g transform={`translate(${a} ${b})`}>
      <ellipse rx="11" ry="6.400" fill="#8a7a55" fillOpacity=".3" />
      <path d="M0 0V-16" stroke="#64748b" strokeWidth="4" />
      <path d="M-11-18V-15A11 6.400 0 0 0 11-15V-18Z" fill="#0f172a" />
      <ellipse cy="-18" rx="11" ry="6.400" fill="#475569" />
    </g>
  );
}

function Benang({ x, y, z, warna }) {
  const [a, b] = iso(x, y, z);
  return (
    <g transform={`translate(${a} ${b})`}>
      <path d="M-5 0-2-13H2L5 0A5 2.800 0 0 1-5 0Z" fill={warna} />
      <ellipse cy="-13" rx="2" ry="1.200" fill="#fff" />
    </g>
  );
}

const Jarum = ({ x, y, z, t }) => {
  const [a, b] = iso(x, y, z);
  return <path className="denah-tusuk" d={`M${a} ${b}v${-t}`} stroke="#f8fafc" strokeWidth="2.200" />;
};

export const Potong = () => larik(3).map((i) => (
  <Taruh key={i} x={8} y={i * 100}>
    <Meja p={424} l={74} t={34} />
    <Balok x={14} y={9} z={34} p={396} l={56} t={14} nada="kain" />
    {/* Lapisan kain yang ditumpuk terlihat di sisi tumpukannya. */}
    <path d={[38, 42].map((z) => `M${iso(14, 65, z).join(' ')}L${iso(410, 65, z).join(' ')}L${iso(410, 9, z).join(' ')}`).join('')} fill="none" stroke="#78350f" strokeOpacity=".45" strokeWidth="1" />
    <Rebah x={14} y={9} z={48}>
      <path className="denah-kapur" d="M24 48V22q12 10 26-10h26q12 20 26 10v26zM124 48V10h50q-5 16 10 20v18zM210 48V30q10-4 10-20h44v38zM286 48q0-38 20-38t20 38zM344 48V12h32v36z" />
    </Rebah>
    <g className="denah-potong">
      <Balok x={10} y={-8} z={34} p={16} l={8} t={46} nada="gelap" />
      <path d={jalur([18, 8, 46], [18, 66, 46], [18, 66, 78], [18, 8, 78])} fill="#cbd5e1" />
      <path d={jalur([18, 8, 46], [18, 66, 46], [18, 66, 50], [18, 8, 50])} fill="#f8fafc" />
      <Balok x={10} y={74} z={34} p={16} l={8} t={46} nada="gelap" />
      <Balok x={10} y={-8} z={78} p={16} l={90} t={12} nada="gelap" />
      <Balok x={9} y={26} z={88} p={18} l={22} t={12} nada="merah" />
    </g>
  </Taruh>
));

const WARNA_BENANG = ['#b91c1c', '#f59e0b', '#f8fafc', '#1f4fa0'];

export const Bordir = () => larik(2).map((i) => (
  <Taruh key={i} x={8} y={i * 148 + 6}>
    <path d={jalur([6, 6], [440, 6], [440, 116], [6, 116])} fill="#8a7a55" fillOpacity=".28" />
    <Balok y={28} p={424} l={80} t={38} />
    <Balok y={0} p={424} l={28} t={104} nada="gelap" />
    <Balok x={6} y={42} z={38} p={412} l={58} t={3} nada="kain" />
    {larik(12).map((k) => (
      <g key={k}>
        <Benang x={24 + k * 34} y={12} z={104} warna={WARNA_BENANG[k % 4]} />
        <Rebah x={24 + k * 34} y={78} z={42}>
          <circle r="14" fill="#fff" stroke="#0f172a" strokeWidth="2.500" />
          <path pathLength="1" className="denah-sulam" d={HURUF} transform="scale(1.2)" />
        </Rebah>
        <Jarum x={24 + k * 34} y={60} z={44} t={22} />
        <Balok x={14 + k * 34} y={28} z={62} p={20} l={34} t={30} nada="logam" />
      </g>
    ))}
  </Taruh>
));

export const Sablon = () => larik(12).map((i) => (
  <Taruh key={i} x={4 + (i % 4) * 112} y={Math.floor(i / 4) * 100}>
    <Meja p={94} l={82} />
    <Kaos x={10} y={6} z={32} skala={0.96} />
    <Rebah x={45} y={46} z={36}><g className="denah-cetak"><rect x="-13" y="-13" width="26" height="26" fill="#b91c1c" /><path d={HURUF} fill="none" stroke="#fff" strokeWidth="2.800" /></g></Rebah>
    <g className="denah-kasa">
      <Rebah x={45} y={46} z={42}>
        <path fillRule="evenodd" fill="#0f172a" d="M-26-26H26V26H-26ZM-20-20V20H20V-20Z" />
        <path d="M-20-20H20V20H-20Z" fill="#fff" fillOpacity=".5" />
      </Rebah>
      <g className="denah-rakel"><Balok x={27} y={26} z={42} p={36} l={6} t={12} nada="merah" /></g>
    </g>
  </Taruh>
));

export const Jahit = () => larik(24).map((i) => (
  <Taruh key={i} x={2 + (i % 6) * 76} y={Math.floor(i / 6) * 74} style={{ '--m': (i * 5) % 7 }}>
    <Meja p={62} l={40} t={30} />
    <g className="denah-suap"><Balok x={4} y={16} z={30} p={26} l={22} t={2} nada="kain" /></g>
    <Jarum x={14} y={20} z={33} t={12} />
    <Balok x={8} y={12} z={42} p={11} l={12} t={14} nada="logam" />
    <Balok x={42} y={12} z={30} p={11} l={12} t={26} nada="logam" />
    <Balok x={8} y={12} z={54} p={45} l={12} t={9} nada="logam" />
    <Balok x={53} y={14} z={50} p={4} l={8} t={10} nada="gelap" />
    <Benang x={36} y={18} z={63} warna={WARNA_BENANG[i % 2]} />
    <Bangku x={28} y={56} />
  </Taruh>
));

export const Obras = () => larik(8).map((i) => (
  <Taruh key={i} x={4 + (i % 4) * 112} y={6 + Math.floor(i / 4) * 142} style={{ '--m': (i * 3) % 7 }}>
    <Meja p={96} l={70} />
    <Balok x={26} y={12} z={32} p={50} l={26} t={32} nada="logam" />
    <Balok x={26} y={38} z={32} p={24} l={8} t={16} nada="gelap" />
    <Balok x={26} y={14} z={64} p={50} l={10} t={3} nada="gelap" />
    {larik(5).map((k) => <Benang key={k} x={31 + k * 10} y={19} z={67} warna={WARNA_BENANG[k % 4]} />)}
    <Balok x={6} y={48} z={32} p={84} l={18} t={3} nada="kain" />
    <Rebah x={6} y={48} z={35}><path className="denah-obras" d="M2 2l5 7 5-7 5 7 5-7 5 7 5-7 5 7 5-7 5 7 5-7 5 7 5-7 5 7 5-7 5 7 5-7" /></Rebah>
    <Jarum x={38} y={48} z={36} t={12} />
    <Bangku x={46} y={92} />
  </Taruh>
));

const PAPAN = 'M0 0H130Q196 4 196 40 196 76 130 80H0Z';

export const Setrika = () => larik(4).map((i) => (
  <Taruh key={i} x={14 + (i % 2) * 228} y={12 + Math.floor(i / 2) * 142} style={{ '--m': i }}>
    <Rebah x={8} y={6}><path d={PAPAN} fill="#8a7a55" fillOpacity=".28" /></Rebah>
    <Balok x={24} y={38} p={20} l={38} t={26} nada="gelap" /><Balok x={128} y={38} p={20} l={38} t={26} nada="gelap" />
    {larik(5).map((k) => <Rebah key={k} z={26 + k * 2}><path d={PAPAN} fill={k < 4 ? '#c2b28e' : '#fbf6ea'} /></Rebah>)}
    <Kaos x={32} y={4} z={34} />
    <g className="denah-gosok">
      {larik(5).map((k) => <Rebah key={k} x={34} y={28} z={38 + k * 3}><path d="M0 0H30Q50 2 56 13 50 24 30 26H0Z" fill={k ? '#1e293b' : '#e2e8f0'} /></Rebah>)}
      <Rebah x={34} y={28} z={51}><path d="M0 0H30Q50 2 56 13 50 24 30 26H0Z" fill="#475569" /></Rebah>
      <Balok x={42} y={37} z={51} p={6} l={8} t={10} nada="gelap" /><Balok x={64} y={37} z={51} p={6} l={8} t={10} nada="gelap" />
      <Balok x={40} y={37} z={61} p={34} l={8} t={6} nada="merah" />
    </g>
    <Taruh x={90} y={40} z={62}>
      {larik(3).map((k) => <path key={k} className="denah-uap" style={{ '--u': k }} d={`M${-22 + k * 22} 0q-8-9 0-18t0-18`} />)}
    </Taruh>
  </Taruh>
));

/** Isi baki di ban berjalan. Bentuknya mengikuti meja yang baru dilewati. */
export function Muatan({ tahap }) {
  const potongan = <Balok x={-20} y={-18} z={6} p={40} l={36} t={12} nada="kain" />;
  const isi = [
    <g key="0">
      <path d={`M${iso(0, -26, 20).join(' ')}L${iso(0, 24, 20).join(' ')}`} stroke="var(--kain-b)" strokeWidth="28" />
      <g transform={`translate(${iso(0, 24, 20).join(' ')})`}><ellipse rx="9" ry="14" transform="rotate(-14)" fill="var(--kain-a)" /><ellipse rx="3.500" ry="5.500" transform="rotate(-14)" fill="#ad7f4e" /></g>
    </g>,
    <g key="1">{potongan}<Rebah x={-20} y={-18} z={18}><path className="denah-kapur" d="M5 31V14q6 3 12-9h8q6 12 11 9v17z" /></Rebah></g>,
    <g key="2">{potongan}<Rebah z={18}><circle r="12" fill="#fff" /><path d={HURUF} fill="none" stroke="#b91c1c" strokeWidth="2.600" /></Rebah></g>,
    <g key="3">{potongan}<Rebah z={18}><rect x="-13" y="-13" width="26" height="26" fill="#b91c1c" /><path d={HURUF} fill="none" stroke="#fff" strokeWidth="2.800" /></Rebah></g>,
    <g key="4"><Kaos x={-26} y={-25} z={8} skala={0.7} /></g>,
    <g key="5"><Kaos x={-26} y={-25} z={8} skala={0.7} /><Kaos x={-26} y={-25} z={14} skala={0.7} /></g>,
    <g key="6"><Balok x={-22} y={-20} z={6} p={44} l={40} t={34} nada="kayu" /><path d={jalur([-4, -20, 40], [4, -20, 40], [4, 20, 40], [-4, 20, 40])} fill="#ad7f4e" /></g>,
  ];
  return (
    <>
      <Balok x={-27} y={-25} p={54} l={50} t={6} nada="logam" />
      <g key={tahap} className="denah-muatan">{isi[tahap]}</g>
    </>
  );
}

const LEBAR = 1570;
const DALAM = 930;
const TEMBOK = 150;

/** Lantai, dua dinding belakang, dan ban berjalan yang menghubungkan keenam meja. */
export function Ruangan({ sabuk }) {
  const jendela = (x) => jalur([x, 0, 56], [x + 150, 0, 56], [x + 150, 0, 122], [x, 0, 122]);
  const gerbang = (y) => jalur([0, y - 40, 0], [0, y + 40, 0], [0, y + 40, 86], [0, y - 40, 86]);
  return (
    <>
      <path d={jalur([0, 0, 0], [LEBAR, 0, 0], [LEBAR, 0, TEMBOK], [0, 0, TEMBOK])} fill="#e9dfc8" />
      <path d={jalur([0, 0, 0], [0, DALAM, 0], [0, DALAM, TEMBOK], [0, 0, TEMBOK])} fill="#d5c7a6" />
      <path d={jalur([-14, -14, TEMBOK], [LEBAR, -14, TEMBOK], [LEBAR, 0, TEMBOK], [0, 0, TEMBOK], [0, DALAM, TEMBOK], [-14, DALAM, TEMBOK])} fill="#fbf6ea" />
      <path d={larik(6).map((i) => jendela(70 + i * 250)).join('')} fill="#dbeafe" stroke="#1e293b" strokeWidth="5" strokeLinejoin="round" />
      <path d={larik(6).map((i) => `M${iso(145 + i * 250, 0, 56).join(' ')}V${iso(145 + i * 250, 0, 122)[1]}`).join('')} stroke="#1e293b" strokeWidth="4" />
      <Balok z={-28} p={LEBAR} l={DALAM} t={28} />
      <path d={`${larik(15).map((i) => `M${iso((i + 1) * 98, 0).join(' ')}L${iso((i + 1) * 98, DALAM).join(' ')}`).join('')}${larik(8).map((i) => `M${iso(0, (i + 1) * 103).join(' ')}L${iso(LEBAR, (i + 1) * 103).join(' ')}`).join('')}`} stroke="#e6dbc0" strokeWidth="2" />
      <path d={`${gerbang(sabuk.atas)}${gerbang(sabuk.bawah)}`} fill="#0f172a" />
      <Balok y={sabuk.atas - 32} p={sabuk.kanan + 32} l={64} t={10} nada="logam" />
      <Balok x={sabuk.kanan - 32} y={sabuk.atas - 32} p={64} l={sabuk.bawah - sabuk.atas + 64} t={10} nada="logam" />
      <Balok y={sabuk.bawah - 32} p={sabuk.kanan + 32} l={64} t={10} nada="logam" />
      <path d={jalur([0, sabuk.atas - 24, 10], [sabuk.kanan + 24, sabuk.atas - 24, 10], [sabuk.kanan + 24, sabuk.bawah + 24, 10], [0, sabuk.bawah + 24, 10], [0, sabuk.bawah - 24, 10], [sabuk.kanan - 24, sabuk.bawah - 24, 10], [sabuk.kanan - 24, sabuk.atas + 24, 10], [0, sabuk.atas + 24, 10])} fill="#1e293b" />
    </>
  );
}
