import { FABRIC_COLORS } from '../../constants/orderOptions';

const TINTA = 'var(--tinta)';
const KERTAS = 'var(--kertas)';
const KAIN = 'var(--kain)';
const KAIN2 = 'var(--kain-dua)';
const JAHITAN = 'var(--jahitan)';
const AKSEN = 'var(--aksen)';
const GELAP = 'var(--gelap)';
const LOGAM = 'var(--logam)';
const MUDA = 'var(--muda)';
const KAYU = 'var(--kayu)';
const KARDUS = 'var(--kardus)';
const KULIT = '#c98f66';
const SERAGAM = '#334155';
const CELANA = '#64748b';

const garis = { stroke: TINTA, strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', fill: 'none' };

const terang = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 110;
};

export const warnaJahitan = (kain) => (terang(kain) ? '#1e293b' : '#cbd5e1');

/** Baju di gambar memakai warna dan jenis pesanan pelanggan. */
export function gayaKain(warna = '') {
  const cocok = FABRIC_COLORS.filter((c) => warna.includes(c.name));
  // "Putih Tulang" juga memuat "Putih", jadi nama yang termuat di nama lain dilewati.
  const [utama = '#94a3b8', kedua = utama] =
    warna.match(/#[0-9A-Fa-f]{6}/g) || cocok.filter((c) => !cocok.some((d) => d !== c && d.name.includes(c.name))).map((c) => c.hex);
  return { '--kain': utama, '--kain-dua': kedua, '--jahitan': warnaJahitan(utama), '--jahitan-dua': warnaJahitan(kedua) };
}

function potongan(kategori = '') {
  if (/jaket|hoodie|wearpack/i.test(kategori)) return 'jaket';
  if (/kemeja|pd[hl]/i.test(kategori)) return 'kemeja';
  if (/polo/i.test(kategori)) return 'polo';
  return 'kaos';
}

const LENGAN = {
  panjang: ['M-12-30-29-24-40 22-29 27-22-2Z', 'M12-30 29-24 40 22 29 27 22-2Z'],
  pendek: ['M-12-30-30-23-42-2-29 6-22-5Z', 'M12-30 30-23 42-2 29 6 22-5Z'],
};
const BADAN = 'M-12-30-27-24-22-4V33H22V-4L27-24 12-30Q0-21-12-30Z';

function Busana({ jenis }) {
  const [kiri, kanan] = LENGAN[jenis === 'jaket' ? 'panjang' : 'pendek'];
  return (
    <>
      <path d={`${kiri}${kanan}`} fill={KAIN2} />
      <path d={BADAN} fill={KAIN} />
      <path d="M12 32V-8L20-24 27-24 22-4V32Z" fill="#000" fillOpacity=".1" stroke="none" />
      <g stroke={JAHITAN} strokeWidth="1.4">
        {jenis === 'kaos' && <path d="M-15-28Q0-14 15-28" />}
        {jenis === 'kemeja' && <path d="M0-17V32M6-7H16V3L11 6 6 3ZM6-3H16M-16-7H-6V3L-11 6-16 3ZM-16-3H-6" />}
        {jenis === 'kemeja' && <path d="M-3-9V28" strokeDasharray="0 9" strokeWidth="2.6" />}
        {jenis === 'polo' && <path d="M-4-18V0H4V-18M0-10V-9M0-4V-3" />}
        {jenis === 'jaket' && <path d="M0-17V27M-21 27H21M-17 10-9 18M17 10 9 18" />}
        <path d={jenis === 'jaket' ? 'M-38 17-28 21M38 17 28 21' : 'M-39-4-28 2M39-4 28 2M-21 29H21'} strokeDasharray="3 3" />
      </g>
      {jenis !== 'kaos' && <path d="M-12-30-16-24-8-14 0-21 8-14 16-24 12-30Q0-21-12-30Z" fill={KAIN2} />}
    </>
  );
}

function Lipatan({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M4 0H46Q50 0 50 4V13H4Q0 13 0 9V4Q0 0 4 0Z" fill={KAIN} />
      <path d="M8 6.5H50" stroke={JAHITAN} strokeWidth="1.4" />
    </g>
  );
}

function Gulungan({ x, y, r = 10, isi = LOGAM }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={isi} />
      <circle r={r * 0.62} strokeWidth="1.2" />
      <circle r={r * 0.28} fill={KERTAS} strokeWidth="1.4" />
    </g>
  );
}

function PesananDiterima({ jenis }) {
  return (
    <>
      <path d="M56 116 46 128M144 116 154 128" />
      <rect x="40" y="38" width="120" height="82" rx="2" fill={KAYU} />
      <rect x="47" y="45" width="106" height="68" fill={KERTAS} />
      <path d="M92 34H108V43H92Z" fill={LOGAM} />
      <g transform="translate(88 79) scale(.86)">
        <g className="adegan-isi"><Busana jenis={jenis} /></g>
        <path className="adegan-tulis" pathLength="1" d={`${BADAN}${LENGAN[jenis === 'jaket' ? 'panjang' : 'pendek'].join('')}`} />
      </g>
      <g strokeWidth="1.3" stroke={AKSEN}>
        <path className="adegan-ukur" pathLength="1" d="M130 53V107M127 53H133M127 107H133" />
      </g>
      <rect x="138" y="53" width="9" height="9" fill={KAIN} strokeWidth="1.4" />
      <rect x="138" y="65" width="9" height="9" fill={KAIN2} strokeWidth="1.4" />
      <path className="adegan-setuju" pathLength="1" d="M137 99 141 104 149 92" stroke="var(--setuju)" strokeWidth="3" />
      <path d="M17 104 14 92M22 104V88M27 104 31 91" stroke={AKSEN} strokeWidth="3" />
      <path d="M12 104H32L30 127H14Z" fill={KERTAS} />
      <circle cx="180" cy="117" r="9" fill={AKSEN} />
      <circle cx="180" cy="117" r="3" fill={KERTAS} />
      <path d="M180 126H162" stroke={AKSEN} strokeWidth="3" />
    </>
  );
}

function AntreanProduksi() {
  return (
    <>
      <path d="M112 72H194M122 72V79M184 72V79" />
      <Gulungan x={131} y={61} isi={AKSEN} /><Gulungan x={153} y={61} /><Gulungan x={175} y={61} isi={GELAP} />
      <Gulungan x={142} y={43} isi={KERTAS} /><Gulungan x={164} y={43} isi={KAIN2} />
      <path d="M52 88 34 127M52 88 70 127" strokeWidth="4" />
      <path d="M52 118Q70 116 84 120H188V126H52Z" fill={KAIN} />
      <g className="adegan-putar">
        <circle cx="52" cy="88" r="31" fill={KAIN} />
        <g stroke={JAHITAN} strokeWidth="1.3">
          <circle cx="52" cy="88" r="25" strokeDasharray="60 10" />
          <circle cx="52" cy="88" r="19" strokeDasharray="44 9" />
          <circle cx="52" cy="88" r="14" strokeDasharray="30 8" />
        </g>
        <circle cx="52" cy="88" r="9" fill={KARDUS} />
        <circle cx="52" cy="88" r="4" fill={KERTAS} />
      </g>
      <path className="adegan-kain" d="M188 123H84" stroke={JAHITAN} strokeWidth="1.4" strokeDasharray="6 6" />
      <path d="M122 119V92H128V119M119 119H180V113H119Z" fill={LOGAM} />
      <path d="M134 113V116M144 113V116M154 113V116M164 113V116M174 113V116" strokeWidth="1.3" />
    </>
  );
}

function PotongJahit() {
  return (
    <>
      <path d="M180 126V40M170 44H188" />
      <path d="M173 78 176 56H184L187 78Z" fill={KAIN} />
      <path d="M171 78H189" strokeWidth="3" />
      <path d="M180 56V44L132 50 84 46 78 66 72 92" stroke={AKSEN} strokeWidth="1.5" />
      <path d="M100 140H140V156H100Z" fill={GELAP} />
      <path d="M140 148H150M120 133V140" strokeWidth="3" />
      <path d="M44 119H160V127H44Z" fill={LOGAM} />
      <path d="M150 119V72Q150 58 136 58H76Q62 58 62 70V92H82V82H112Q120 82 120 90V119Z" fill={KERTAS} />
      <path d="M150 119V72Q150 63 143 60V119Z" fill={LOGAM} stroke="none" />
      <path d="M150 119V72Q150 58 136 58H76" />
      <path d="M90 65H124V74H90Z" fill={GELAP} strokeWidth="1.4" />
      <circle cx="134" cy="98" r="5" fill={AKSEN} strokeWidth="1.4" />
      <path d="M150 70H158V94H150Z" fill={GELAP} />
      <path className="adegan-kain" d="M154 73V92" stroke={LOGAM} strokeWidth="5" strokeDasharray="2 4" strokeLinecap="butt" />
      <path d="M10 120H18Q30 120 42 113H106V118H46Q34 126 18 126H10Z" fill={KAIN} />
      <path className="adegan-kain" d="M72 115.5H42" stroke={JAHITAN} strokeWidth="1.6" strokeDasharray="6 6" />
      <path d="M78 92V110M72 112H86" strokeWidth="3" />
      <g className="adegan-jarum">
        <path d="M68 90H75V99H68Z" fill={LOGAM} strokeWidth="1.5" />
        <path d="M71.5 99V113" strokeWidth="1.8" />
      </g>
      <path d="M84 171 88 165H122L126 171Z" fill={LOGAM} />
    </>
  );
}

function QcFinishing({ jenis }) {
  return (
    <>
      <path d="M26 127V38H176V127" strokeWidth="3" />
      <path d="M88 38Q95 46 88 50L66 60H110L88 50" />
      <g transform="translate(88 85)"><Busana jenis={jenis} /></g>
      <g className="adegan-setrika">
        <path d="M152 86Q168 92 164 128V158" strokeWidth="4" stroke={GELAP} />
        <path d="M136 74H142L146 80H158V89H146L142 95H136Z" fill={KERTAS} />
        <path d="M136 74V95" stroke={AKSEN} strokeWidth="4" />
        {[76, 85, 94].map((y, i) => (
          <path key={y} className="adegan-uap" style={{ '--mulai': `${i * -0.6}s` }} d={`M130 ${y}q-4-4-8 0t-8 0`} stroke={LOGAM} strokeWidth="2.5" />
        ))}
      </g>
      <path d="M148 142H182V168H148Z" fill={KERTAS} />
      <path d="M154 149H164M154 155H164" strokeWidth="1.4" />
      <path d="M172 148V156" stroke={AKSEN} strokeWidth="4" />
      <path d="M36 38V62M36 62 30 68V84H42V68Z" fill={AKSEN} strokeWidth="1.5" />
      <path d="M33 74H39M33 78H39" strokeWidth="1.3" />
    </>
  );
}

function Selesai() {
  return (
    <>
      <path d="M150 101H190V127H150Z" fill={KARDUS} />
      <path d="M154 77H186V101H154Z" fill={KARDUS} />
      <path d="M170 77V87M170 101V111" stroke={KAYU} strokeWidth="6" strokeLinecap="butt" />
      <path d="M158 92H165V97H158ZM154 117H162V122H154Z" fill={KERTAS} strokeWidth="1.2" />
      <path d="M72 88 80 78H130L138 88Z" fill={KAYU} />
      <Lipatan x={8} y={114} /><Lipatan x={8} y={101} />
      <g className="adegan-kemas"><Lipatan x={8} y={88} /></g>
      <path d="M72 88H138V127H72Z" fill={KARDUS} />
      <path d="M126 88H138V127H126Z" fill="#000" fillOpacity=".08" stroke="none" />
      <path d="M72 88 62 98 66 106 72 100M138 88 148 98 144 106 138 100" fill={KARDUS} />
      <path d="M80 108H100V120H80Z" fill={KERTAS} strokeWidth="1.4" />
      <path d="M84 112H96M84 116H92" strokeWidth="1.2" />
    </>
  );
}

const ADEGAN = {
  'Pesanan Diterima': PesananDiterima,
  'Antrean Produksi': AntreanProduksi,
  'Sedang Dipotong & Dijahit': PotongJahit,
  'QC & Finishing': QcFinishing,
  Selesai,
};

/** Satu panel untuk satu tahap. Meja, lampu, dan lantainya sama supaya kelimanya terbaca satu seri. */
export function AdeganTahap({ tahap, tercapai, aktif, kategori, warna }) {
  const Gambar = ADEGAN[tahap];
  if (!Gambar) return null;
  return (
    <svg
      viewBox="0 0 200 184"
      aria-hidden="true"
      data-diam={!tercapai || undefined}
      style={tercapai ? gayaKain(warna) : undefined}
      className="adegan block w-full bg-slate-100"
    >
      <g {...garis}>
        <path d="M-4 172H204V188H-4Z" fill={MUDA} />
        <g className="adegan-lampu">
          {tercapai && <path d="M86 27H114L164 127H36Z" fill={aktif ? '#fde7ad' : '#fdf5dc'} stroke="none" />}
          <path d="M100 6V15" />
          <path d="M86 27 92 15H108L114 27Z" fill={tercapai ? AKSEN : GELAP} />
        </g>
        <path d="M-4 6H204" />
        <path d="M18 133V172M182 133V172M18 162H182" stroke={LOGAM} strokeWidth="5" />
        <Gambar jenis={potongan(kategori)} />
        <path d="M-4 127H204V134H-4Z" fill={KAYU} />
      </g>
    </svg>
  );
}

function Kardus() {
  return (
    <>
      <path d="M-20-20H20V20H-20Z" fill={KARDUS} />
      <path d="M12-20H20V20H12Z" fill="#000" fillOpacity=".08" stroke="none" />
      <path d="M-4-20H4V-8H-4Z" fill={KAYU} strokeWidth="1.4" />
      <path d="M-15 4H-1V15H-15Z" fill={KERTAS} strokeWidth="1.4" />
      <path d="M-12 8H-4M-12 11H-7" strokeWidth="1.2" />
    </>
  );
}

/** Lengan atau kaki dengan garis tepi setebal gambar lain. */
function Anggota({ d, w, warna }) {
  return (
    <>
      <path d={d} strokeWidth={w + 4} />
      <path d={d} strokeWidth={w} stroke={warna} />
    </>
  );
}

function Roda({ x }) {
  return (
    <g transform={`translate(${x} -21)`}>
      <circle r="17" stroke={TINTA} strokeWidth="8" fill={KERTAS} />
      <g className="adegan-roda">
        <circle r="13" fill={KERTAS} stroke="none" />
        <path d="M0-12V12M-11.4-3.7 11.4 3.7M-7 9.7 7-9.7M-11.4 3.7 11.4-3.7M-7-9.7 7 9.7" stroke={CELANA} strokeWidth="2" />
      </g>
      <circle r="4.5" fill={LOGAM} />
    </g>
  );
}

function Helm() {
  return (
    <>
      <path d="M-15 8Q-20-17 2-17 18-16 17 1L15 11Q6 16-5 14-13 14-15 8Z" fill={AKSEN} />
      <path d="M3-7H16Q18-1 16 5H6Q1-1 3-7Z" fill={GELAP} />
      <path d="M-14-3Q-4-9 2-8" stroke={KERTAS} strokeWidth="2.5" />
    </>
  );
}

/** Titik nol di tanah, di tengah kedua roda. */
function Motor({ kurir, children }) {
  return (
    <>
      <Roda x={-58} />
      <path d="M46-74 62-21" strokeWidth="8" /><path d="M46-74 62-21" stroke={LOGAM} strokeWidth="4" />
      <Roda x={62} />
      <g className="adegan-guncang">
        <path d="M-96-66H-60M-90-66-72-52" strokeWidth="4" />
        {children}
        <path d="M-60-30-16-34-8-18-54-14Q-64-20-60-30Z" fill={LOGAM} />
        <circle cx="-20" cy="-25" r="5" fill={KERTAS} strokeWidth="1.5" />
        <path d="M-94-22-50-26-46-18-92-13Z" fill={GELAP} />
        <path d="M-92-58-30-62Q-18-58-12-38H18L32-78Q36-90 46-86L54-66Q58-50 46-40L38-22H-22Q-34-42-60-42-78-42-92-50Z" fill={AKSEN} />
        <path d="M-12-38H18L22-30H-8Z" fill={GELAP} strokeWidth="1.5" />
        <path d="M-84-51Q-54-56-32-51M38-70 32-46" strokeWidth="1.5" />
        <path d="M-96-58H-90V-50H-95Z" fill="#b45309" strokeWidth="1.5" />
        <path d="M-88-60Q-88-68-74-69H-24Q-16-67-20-60Z" fill={GELAP} />
        <path d="M36-30Q42-50 64-48 84-44 88-26 72-40 58-38 46-36 42-24Z" fill={AKSEN} />
        <path d="M44-80 55-76 56-66 48-68Z" fill={KERTAS} />
        <path d="M42-84 38-96 32-108" strokeWidth="2.5" />
        <ellipse cx="30" cy="-111" rx="7" ry="4.5" transform="rotate(-20 30 -111)" fill={LOGAM} />
        <path d="M24-94 40-97" strokeWidth="6" />
        {kurir && (
          <>
            <Anggota d="M-44-72-4-72 4-46" w={13} warna={CELANA} />
            <path d="M-4-44H12Q18-43 18-38H-4Z" fill={GELAP} />
            <path d="M-58-66Q-64-104-50-120-38-130-24-120-20-94-32-64Z" fill={SERAGAM} />
            <path d="M-60-90-24-92M-59-83-26-85" stroke={AKSEN} strokeWidth="3" />
            <Anggota d="M-36-112-10-92 26-96" w={10} warna={SERAGAM} />
            <circle cx="28" cy="-96" r="6" fill={GELAP} />
            <g transform="translate(-30 -139)"><Helm /></g>
          </>
        )}
      </g>
    </>
  );
}

/** Titik nol di kaki, menghadap kanan. Bahunya di (0, -96), tempat lengan dipasang. */
function Orang({ baju, celana = CELANA, helm, kerudung, children }) {
  return (
    <>
      <Anggota d="M-5-52-8-5" w={12} warna={celana} />
      <Anggota d="M4-52 8-5" w={12} warna={celana} />
      <path d="M-15-6H-4Q2-4 2 1H-15ZM1-6H12Q18-4 18 1H1Z" fill={GELAP} />
      <path d="M-4-108H4V-98H-4Z" fill={KULIT} />
      <path d="M-14-94Q-13-102-4-103H4Q13-102 14-92L13-48H-13Z" fill={baju} />
      {helm && <path d="M-14-74H14M-14-67H14" stroke={AKSEN} strokeWidth="3" />}
      <g transform="translate(1 -117)">
        {helm && <Helm />}
        {!helm && <path d="M-10-3Q-10-13 1-13 11-12 11-2L13 2 11 4Q11 11 3 11-9 11-10-3Z" fill={KULIT} />}
        {!helm && <path d="M7-3V-1.5M6 6 9 5.5" strokeWidth="1.8" />}
        {!helm && !kerudung && <path d="M-11 3Q-15-17 2-17 14-16 11-6 2-5-2-9-3-1-6 1-7 5-11 3Z" fill={TINTA} />}
        {kerudung && <path d="M9-11Q2-20-8-14-18-4-14 22 0 30 13 22 12 14 6 10 0 0 9-11Z" fill={kerudung} />}
      </g>
      {children}
    </>
  );
}

function Lengan({ warna }) {
  return (
    <>
      <Anggota d="M0 3 9 17 24 13" w={9} warna={warna} />
      <circle cx="28" cy="12" r="5" fill={KULIT} />
    </>
  );
}

const jauh = { stroke: '#b8c4d2', strokeWidth: 1.5 };

/** Selebar 960, sama dengan bidang gambar, supaya putarannya tidak terlihat menyambung. */
function DeretanRuko() {
  const ruko = [[0, 118, 104], [118, 96, 122], [230, 132, 92], [362, 104, 116], [480, 120, 100], [616, 92, 126], [708, 126, 96], [848, 100, 112]];
  return (
    <g {...jauh}>
      {ruko.map(([x, w, h], i) => (
        <g key={x} transform={`translate(${x} ${222 - h})`}>
          <path d={`M0 0H${w}V${h}H0Z`} fill={i % 2 ? '#e2e8f0' : '#eaeff5'} />
          {i % 3 === 1
            ? <path d={`M-4 0V-6H${w + 4}V0Z`} fill="#d5dde7" />
            : <path d={`M-6 0 10-18H${w - 10}L${w + 6} 0Z`} fill="#d5dde7" />}
          <path d={`M12 14H${w / 2 - 6}V36H12ZM${w / 2 + 6} 14H${w - 12}V36H${w / 2 + 6}ZM12 25H${w / 2 - 6}M${w / 2 + 6} 25H${w - 12}`} fill="#f8fafc" />
          <path d={`M4 48H${w - 4}L${w + 2} 60H-2Z`} fill={i % 2 ? '#f3e3bd' : '#d5dde7'} />
          <path d={`M10 60H${w - 10}V${h}H10Z`} fill="#f1f5f9" />
          <path d={`M10 68H${w - 10}M10 76H${w - 10}M10 84H${w - 10}`} />
        </g>
      ))}
    </g>
  );
}

function TiangListrik() {
  return [80, 400, 720].map((x) => (
    <g key={x} stroke="#94a3b8" strokeWidth="1.5">
      <path d={`M${x} 34Q${x + 160} 62 ${x + 320} 34M${x} 44Q${x + 160} 76 ${x + 320} 44`} />
      <path d={`M${x} 222V24M${x - 14} 34H${x + 14}M${x - 10} 44H${x + 10}`} strokeWidth="4" />
      <path d={`M${x + 120} 222V176`} strokeWidth="4" />
      <path d={`M${x + 120} 178Q${x + 92} 180 ${x + 94} 158 ${x + 92} 138 ${x + 112} 138 ${x + 124} 122 ${x + 136} 138 ${x + 154} 144 ${x + 146} 164 ${x + 146} 180 ${x + 120} 178Z`} fill="#b9cbbf" />
      <path d={`M${x + 120} 178V156M${x + 120} 168 ${x + 130} 158`} />
    </g>
  ));
}

function Gunung() {
  return <path d="M-4 222V120L70 96 150 116 240 72 300 58H372L420 78 520 118 610 92 700 110 800 80 880 104 964 92V222Z" fill="#e3e9f0" stroke="none" />;
}

/** Trotoar hitam putih dan marka bergerak secepat keliling roda. */
function Jalan() {
  return (
    <>
      <path d="M-4 222H964V274H-4Z" fill="#475569" stroke="none" />
      <g className="adegan-jalan" stroke="none">
        <path d="M0 216H1040V226H0Z" fill="#f8fafc" />
        <path d="M0 221H1040" stroke="#334155" strokeWidth="10" strokeDasharray="40 40" strokeLinecap="butt" />
        <path d="M0 261H1040" stroke="#e2e8f0" strokeWidth="4" strokeDasharray="44 36" strokeLinecap="butt" />
      </g>
      <path d="M-4 216H964M-4 226H964" strokeWidth="1.5" />
    </>
  );
}

/** Trotoar lebar tempat motor parkir dan paket berpindah tangan. */
function Halaman() {
  return (
    <>
      <path d="M-4 216H964V256H-4Z" fill="#dbe3ec" />
      <path d="M-4 236H964M60 216 40 236M220 216 200 236M380 216 360 236M540 216 520 236M700 216 680 236M860 216 840 236" stroke="#b8c4d2" strokeWidth="1.5" />
      <path d="M-4 256H964V274H-4Z" fill="#475569" stroke="none" />
      <path d="M-4 256H964V265H-4Z" fill="#f8fafc" />
      <path d="M0 260.5H960" stroke="#334155" strokeWidth="9" strokeDasharray="40 40" strokeLinecap="butt" />
    </>
  );
}

const Latar = () => <><Gunung /><DeretanRuko /><TiangListrik /></>;

function DiJalan() {
  return (
    <>
      <Gunung />
      <g className="adegan-latar" style={{ '--lama': '30s' }}>
        <DeretanRuko /><g transform="translate(960)"><DeretanRuko /></g>
      </g>
      <g className="adegan-latar" style={{ '--lama': '14s' }}>
        <TiangListrik /><g transform="translate(960)"><TiangListrik /></g>
      </g>
      <Jalan />
      <g className="adegan-datang">
        <path d="M386 249H574" stroke="#334155" strokeWidth="7" />
        <g transform="translate(480 247)">
          <Motor kurir><g transform="translate(-84 -88)"><Kardus /></g></Motor>
        </g>
      </g>
    </>
  );
}

function Workshop({ jenis }) {
  return (
    <g transform="translate(150 0)">
      <path d="M0 40H220V216H0Z" fill={KERTAS} />
      <path d="M-10 40 8 16H212L230 40Z" fill="#b45309" />
      <path d="M2 28H218M30 16 22 40M66 16 62 40M102 16V40M138 16 142 40M174 16 182 40" strokeWidth="1.3" />
      <path d="M12 50H208V80H12Z" fill={GELAP} />
      <text x="110" y="71" textAnchor="middle" fill={AKSEN} stroke="none" fontSize="17" fontWeight="700">CV Ristrich</text>
      <path d="M12 92H208V216H12Z" fill="#fef5d6" />
      <path d="M12 92H208V104H12Z" fill={LOGAM} />
      <path d="M12 98H208" strokeWidth="1.3" />
      <path d="M28 126H142M28 126V216M142 126V216" strokeWidth="3" />
      {[54, 85, 116].map((x) => (
        <g key={x} transform={`translate(${x} 154) scale(.62)`}><path d="M0-46V-28" /><Busana jenis={jenis} /></g>
      ))}
      <path d="M22 196H72V216H22ZM30 178H62V196H30Z" fill={KARDUS} />
      <path d="M46 178V186M46 196V204" stroke={KAYU} strokeWidth="5" />
    </g>
  );
}

function Rumah() {
  return (
    <g transform="translate(560 0)">
      <path d="M20 84H220V216H20Z" fill={KERTAS} />
      <path d="M4 88 60 40H184L238 88Z" fill="#b45309" />
      <path d="M20 74H222M38 58H205M80 40 62 88M122 40V88M164 40 182 88" strokeWidth="1.3" />
      <path d="M42 118H92V216H42Z" fill={KAYU} />
      <path d="M50 128H84V160H50ZM50 170H84V206H50Z" strokeWidth="1.5" />
      <circle cx="86" cy="166" r="2.5" fill={AKSEN} strokeWidth="1.5" />
      <path d="M112 118H196V172H112Z" fill="#dbeafe" />
      <path d="M154 118V172M112 136H196M106 172H202" />
      <path d="M100 100H110V112H100Z" fill="#fde7ad" strokeWidth="1.5" />
      <path d="M196 196Q184 176 192 166M198 196Q198 172 206 160M200 196Q212 184 218 172" stroke="#4d7c5f" strokeWidth="5" />
      <path d="M186 194H212L208 216H190Z" fill="#b45309" />
    </g>
  );
}

function SiapDikirim({ jenis }) {
  return (
    <>
      <Latar /><Workshop jenis={jenis} /><Halaman />
      <path d="M464 249H650" stroke="#aebccb" strokeWidth="7" />
      <g transform="translate(560 247)">
        <Motor><g className="adegan-termuat"><g transform="translate(-84 -88)"><Kardus /></g></g></Motor>
      </g>
      <g transform="translate(428 247)">
        <Orang baju={AKSEN}>
          <g transform="translate(0 -96)">
            <g className="adegan-angkat">
              <g transform="translate(48 8)"><g className="adegan-dibawa"><Kardus /></g></g>
              <Lengan warna={AKSEN} />
            </g>
          </g>
        </Orang>
      </g>
    </>
  );
}

function SerahTerima({ ambil, jenis }) {
  const baju = ambil ? AKSEN : SERAGAM;
  return (
    <>
      <Latar />{ambil ? <Workshop jenis={jenis} /> : <Rumah />}<Halaman />
      {!ambil && <path d="M212 249H398" stroke="#aebccb" strokeWidth="7" />}
      {!ambil && <g transform="translate(306 247)"><Motor /></g>}
      <g transform="translate(434 247)"><Orang baju={baju} helm={!ambil} /></g>
      <g transform="translate(530 247) scale(-1 1)"><Orang baju="#e2e8f0" celana="#334155" kerudung="#0f766e" /></g>
      <g transform="translate(476 163)"><g className="adegan-serah"><Kardus /></g></g>
      <g transform="translate(434 151)"><g className="adegan-lepas"><Lengan warna={baju} /></g></g>
      <g transform="translate(530 151) scale(-1 1)"><g className="adegan-terima"><Lengan warna="#e2e8f0" /></g></g>
    </>
  );
}

function SiapDiambil({ jenis }) {
  return (
    <>
      <Latar /><Workshop jenis={jenis} /><Halaman />
      <g transform="translate(446 247)">
        <Orang baju={AKSEN}>
          <g transform="translate(0 -96)">
            <g className="adegan-tunggu">
              <g transform="translate(42 6)"><Kardus /></g>
              <Lengan warna={AKSEN} />
            </g>
          </g>
        </Orang>
      </g>
    </>
  );
}

/** Ilustrasi keadaan pengiriman, bukan posisi kurir. */
export function AdeganPengiriman({ ambil, dikirim, diterima, kategori, warna }) {
  let Gambar = ambil ? SiapDiambil : SiapDikirim;
  if (diterima) Gambar = SerahTerima;
  else if (dikirim) Gambar = DiJalan;

  return (
    <svg
      viewBox="0 0 960 270"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      style={gayaKain(warna)}
      className="adegan block h-56 w-full bg-slate-100 sm:aspect-[960/270] sm:h-auto"
    >
      <g {...garis}><Gambar ambil={ambil} jenis={potongan(kategori)} /></g>
    </svg>
  );
}
