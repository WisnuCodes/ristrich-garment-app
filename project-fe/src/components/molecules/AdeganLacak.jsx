const GELAP = '#0f172a';
const JAKET = '#334155';
const CELANA = '#64748b';
const KUNING = '#f59e0b';
const ABU = '#cbd5e1';
const BAJA = '#94a3b8';
const KULIT = '#d99a6c';
const KARDUS = '#c99560';
const LAKBAN = '#9a6a38';

const waktu = (delay) => ({ '--mulai': delay });

function Kaos({ fill = KUNING, skala = 1 }) {
  return (
    <path
      transform={`scale(${skala})`}
      d="M-10-16-23-9-16 3-11 0V19H11V0L16 3 23-9 10-16Q0-7-10-16Z"
      fill={fill}
      strokeLinejoin="round"
    />
  );
}

function Lencana({ x, y, r = 13 }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="adegan-lencana">
        <circle r={r} fill="#047857" />
        <path d="M-5.5.5-1.5 4.5 6-4" transform={`scale(${r / 13})`} fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </g>
  );
}

function PesananDiterima() {
  return (
    <>
      <rect x="52" y="16" width="96" height="116" rx="8" fill={GELAP} />
      <rect x="60" y="28" width="80" height="96" rx="3" fill="#fff" />
      <rect x="83" y="9" width="34" height="14" rx="4" fill={BAJA} />
      <g transform="translate(100 52)"><Kaos skala={0.85} /></g>
      {[80, 95, 110].map((y, i) => (
        <g key={y}>
          <rect x="69" y={y - 5} width="10" height="10" rx="2" fill="none" stroke={BAJA} strokeWidth="1.5" />
          <rect x="86" y={y - 2} width={[42, 34, 40][i]} height="4" rx="2" fill={ABU} />
          <path className={`adegan-centang adegan-centang-${i + 1}`} pathLength="1" d={`M70 ${y - 1}l4 4 8-9`} fill="none" stroke="#047857" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      <g className="adegan-pena">
        <path d="M84 72 116 40l9 9-32 32-11 2z" fill={KUNING} />
        <path d="m84 72 9 9-11 2z" fill={GELAP} />
        <path d="m112 44 9 9 4-4-9-9z" fill={GELAP} />
      </g>
    </>
  );
}

function AntreanProduksi() {
  return (
    <>
      <path d="M22 12V84M178 12V84" stroke={BAJA} strokeWidth="4" strokeLinecap="round" />
      <path d="M18 44H182M18 78H182" stroke={BAJA} strokeWidth="4" strokeLinecap="round" />
      {[36, 60, 84, 116, 140, 164].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy="31" r="11" fill={[JAKET, KUNING, ABU][i % 3]} />
          <circle cx={x} cy="31" r="4" fill="#fff" />
          {i !== 2 && <circle cx={x} cy="65" r="11" fill={[ABU, JAKET, KUNING][i % 3]} />}
          {i !== 2 && <circle cx={x} cy="65" r="4" fill="#fff" />}
        </g>
      ))}
      <g className="adegan-geser" style={{ '--jarak': '140px', '--lama': '6s' }}>
        {[-120, -50, 20, 90, 160].map((x, i) => (
          <g key={x} transform={`translate(${x} 92)`}>
            <rect width="44" height="22" rx="11" fill={i % 2 ? KUNING : JAKET} />
            <circle cx="33" cy="11" r="11" fill={i % 2 ? '#fcd34d' : CELANA} />
            <circle cx="33" cy="11" r="4" fill="#fff" />
          </g>
        ))}
      </g>
      <rect x="-4" y="114" width="208" height="16" fill={GELAP} />
      {[16, 44, 72, 100, 128, 156, 184].map((x) => (
        <g key={x} transform={`translate(${x} 122)`}>
          <g className="adegan-putar" style={{ '--lama': '1.6s' }}>
            <circle r="5.5" fill={BAJA} />
            <path d="M-5 0H5" stroke={GELAP} strokeWidth="2" />
          </g>
        </g>
      ))}
    </>
  );
}

function PotongJahit() {
  return (
    <>
      <rect x="-4" y="112" width="208" height="8" fill={BAJA} />
      <path d="M30 120V144M170 120V144" stroke={BAJA} strokeWidth="6" />
      <rect x="110" y="14" width="16" height="18" rx="2" fill={KUNING} />
      <path d="M107 13H129M107 33H129" stroke={GELAP} strokeWidth="3" strokeLinecap="round" />
      <path d="M110 24 62 32V84" fill="none" stroke={KUNING} strokeWidth="1.5" />
      <path d="M58 36H146Q158 36 158 48V100H124V66H80V80H48V46Q48 36 58 36Z" fill={GELAP} />
      <rect x="36" y="98" width="130" height="14" rx="4" fill={GELAP} />
      <rect x="88" y="46" width="30" height="9" rx="2" fill={JAKET} />
      <g transform="translate(166 54)">
        <g className="adegan-putar" style={{ '--lama': '0.9s' }}>
          <circle r="13" fill={KUNING} />
          <circle r="7" fill="#fff" />
          <path d="M0-12V12M-12 0H12" stroke={GELAP} strokeWidth="2.5" />
        </g>
      </g>
      <path d="M-4 92H112Q118 92 118 98H-4Z" fill="#fcd34d" />
      <path className="adegan-jahitan" d="M62 95H-4" stroke={GELAP} strokeWidth="2" strokeDasharray="7 5" />
      <g className="adegan-jarum">
        <rect x="58" y="78" width="8" height="8" fill={BAJA} />
        <path d="M62 84V95" stroke={CELANA} strokeWidth="2.5" strokeLinecap="round" />
      </g>
    </>
  );
}

function QcFinishing() {
  return (
    <>
      <path d="M20 14H180" stroke={BAJA} strokeWidth="4" strokeLinecap="round" />
      <g className="adegan-ayun">
        <path d="M100 14Q108 22 100 27L74 40H126L100 27" fill="none" stroke={GELAP} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <g transform="translate(100 76)"><Kaos skala={2.3} /></g>
        <rect x="112" y="66" width="10" height="10" rx="2" fill={GELAP} />
      </g>
      {[34, 48, 166].map((x, i) => (
        <path key={x} className="adegan-uap" style={waktu(`${i * -0.9}s`)} d={`M${x} 128q-8-8 0-16t0-16`} fill="none" stroke={BAJA} strokeWidth="4" strokeLinecap="round" />
      ))}
      <g className="adegan-periksa">
        <path d="m118 94 16 18" stroke={GELAP} strokeWidth="7" strokeLinecap="round" />
        <circle cx="106" cy="80" r="18" fill="#fff" fillOpacity=".55" stroke={GELAP} strokeWidth="4" />
      </g>
    </>
  );
}

function Selesai() {
  return (
    <>
      <path d="M58 76 72 64H128L142 76Z" fill={LAKBAN} />
      <g transform="translate(100 52)">
        <g className="adegan-masuk"><Kaos skala={1.35} /></g>
      </g>
      <path d="M58 76 38 66 30 82 58 90ZM142 76 162 66 170 82 142 90Z" fill="#dcae7c" />
      <rect x="58" y="76" width="84" height="54" rx="2" fill={KARDUS} />
      <rect x="93" y="76" width="14" height="54" fill={LAKBAN} />
      <rect x="66" y="110" width="20" height="12" rx="1" fill="#fff" />
      <Lencana x={146} y={42} />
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

/** Tahap yang belum tercapai diam dan pudar, jadi gerak ikut menandai kemajuan. */
export function AdeganTahap({ tahap, tercapai, aktif }) {
  const Gambar = ADEGAN[tahap];
  if (!Gambar) return null;
  return (
    <svg
      viewBox="0 0 200 144"
      aria-hidden="true"
      data-diam={!tercapai || undefined}
      className={`adegan block w-full max-w-[11rem] lg:max-w-[15rem] rounded-xl ${aktif ? 'bg-amber-100' : 'bg-slate-100'} ${tercapai ? '' : 'grayscale opacity-50'}`}
    >
      <Gambar />
    </svg>
  );
}

function Kardus() {
  return (
    <>
      <rect width="46" height="40" rx="3" fill={KARDUS} />
      <rect x="19" width="8" height="40" fill={LAKBAN} />
      <rect x="5" y="25" width="12" height="9" rx="1" fill="#fff" />
    </>
  );
}

function Roda({ x }) {
  return (
    <g transform={`translate(${x} -20)`}>
      <circle r="20" fill={GELAP} />
      <g className="adegan-roda">
        <circle r="12" fill={ABU} />
        <path d="M0-12V12M-10.4-6 10.4 6M-10.4 6 10.4-6" stroke={CELANA} strokeWidth="2" />
      </g>
      <circle r="4" fill={GELAP} />
    </g>
  );
}

function Helm() {
  return (
    <>
      <circle r="16" fill={KUNING} />
      <path d="M2-8H15Q18 0 14 8H4Q0 0 2-8Z" fill={GELAP} />
      <path d="M-14 6Q0 14 12 11" fill="none" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
    </>
  );
}

/** Titik nol ada di tanah, tepat di tengah motor. */
function Motor({ kurir, paket }) {
  return (
    <>
      <Roda x={-54} />
      <Roda x={58} />
      <g className="adegan-guncang">
        <rect x="-86" y="-24" width="40" height="7" rx="3.5" fill={BAJA} />
        <path d="M44-84 58-20" stroke={GELAP} strokeWidth="6" strokeLinecap="round" />
        <path d="M-82-46Q-80-60-62-60H-6Q-4-38 6-32H32L42-80H54L50-30Q46-20 34-20H-22Q-30-44-54-44-68-44-76-34Z" fill={KUNING} />
        <path d="M36-26Q58-54 82-28" fill="none" stroke={KUNING} strokeWidth="7" strokeLinecap="round" />
        <rect x="-62" y="-68" width="58" height="10" rx="5" fill={GELAP} />
        <path d="M-104-66H-56" stroke={GELAP} strokeWidth="5" strokeLinecap="round" />
        <path d="M44-84 34-94" stroke={GELAP} strokeWidth="6" strokeLinecap="round" />
        <circle cx="55" cy="-72" r="6" fill="#fef3c7" stroke={GELAP} strokeWidth="2" />
        {paket && <g transform="translate(-106 -109)"><Kardus /></g>}
        {kurir && (
          <>
            <path d="M-32-74 4-66 10-36" fill="none" stroke={CELANA} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M4-34H20" stroke={GELAP} strokeWidth="9" strokeLinecap="round" />
            <path d="M-48-68Q-50-112-30-122-10-126-6-108L-16-68Z" fill={JAKET} />
            <path d="M-47-88-12-84" stroke={KUNING} strokeWidth="5" />
            <path d="M-20-110 8-90 34-94" fill="none" stroke="#475569" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="35" cy="-94" r="6" fill={GELAP} />
            <g transform="translate(-14 -138)"><Helm /></g>
          </>
        )}
      </g>
    </>
  );
}

/** Titik nol ada di kaki. Menghadap kanan; balik dengan scale(-1 1). */
function Orang({ baju, helm, melambai }) {
  return (
    <>
      <path d="M-6-42V-4M7-42V-4" stroke={CELANA} strokeWidth="11" strokeLinecap="round" />
      <path d="M-6-1H2M7-1H15" stroke={GELAP} strokeWidth="7" strokeLinecap="round" />
      <rect x="-15" y="-92" width="31" height="54" rx="10" fill={baju} />
      <path d="M2-80 14-62 30-64" fill="none" stroke={baju} strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="-64" r="5" fill={KULIT} />
      {melambai && (
        <g className="adegan-lambai">
          <path d="M-9-82-26-100-24-118" fill="none" stroke={baju} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="-24" cy="-122" r="5.5" fill={KULIT} />
        </g>
      )}
      <g transform="translate(1 -108)">
        {helm ? <Helm /> : (
          <>
            <circle r="14" fill={KULIT} />
            <path d="M-14 3Q-18-16 0-17 14-17 14-5 2-4-4-8-6 2-14 3Z" fill={GELAP} />
            <circle cx="8" cy="0" r="1.8" fill={GELAP} />
          </>
        )}
      </g>
    </>
  );
}

function Workshop() {
  return (
    <>
      <rect x="180" y="62" width="170" height="124" fill="#fff" />
      <path d="M170 62 184 34H346L360 62Z" fill={GELAP} />
      <rect x="198" y="74" width="134" height="22" rx="3" fill={GELAP} />
      <text x="265" y="90" textAnchor="middle" fill={KUNING} fontSize="13" fontWeight="700">CV Ristrich</text>
      <rect x="198" y="108" width="66" height="44" rx="2" fill={ABU} />
      <g transform="translate(231 131)"><Kaos skala={0.9} /></g>
      <rect x="282" y="108" width="46" height="78" fill={JAKET} />
      <circle cx="320" cy="148" r="3" fill={KUNING} />
    </>
  );
}

function RumahPenerima() {
  return (
    <>
      <rect x="496" y="82" width="130" height="104" fill="#fff" />
      <path d="M480 86 561 28 642 86Z" fill={JAKET} />
      <rect x="514" y="112" width="42" height="74" fill={KUNING} />
      <circle cx="548" cy="150" r="3" fill={GELAP} />
      <rect x="574" y="108" width="36" height="34" rx="2" fill={ABU} stroke={JAKET} strokeWidth="3" />
      <path d="M592 108V142" stroke={JAKET} strokeWidth="3" />
    </>
  );
}

function Pohon({ x, s = 1 }) {
  return (
    <g transform={`translate(${x} 186) scale(${s})`}>
      <path d="M0 0V-46" stroke={BAJA} strokeWidth="6" />
      <circle cy="-62" r="24" fill="#b6c5d4" />
    </g>
  );
}

/** Lebar 800 dan digambar dua kali, jadi putarannya tidak terlihat menyambung. */
function Kota() {
  const gedung = [[0, 70, 92], [86, 54, 120], [156, 90, 70], [270, 60, 134], [340, 84, 88], [450, 58, 112], [524, 96, 74], [640, 62, 126], [714, 72, 84]];
  return gedung.map(([x, w, h]) => (
    <g key={x}>
      <rect x={x} y={186 - h} width={w} height={h} fill="#dbe3ec" />
      <path d={`M${x + 12} ${200 - h}H${x + w - 12}M${x + 12} ${218 - h}H${x + w - 12}`} stroke="#f8fafc" strokeWidth="8" strokeDasharray="10 9" />
    </g>
  ));
}

function Jalan() {
  return (
    <>
      <rect x="-10" y="184" width="820" height="46" fill={JAKET} />
      <path d="M-10 186H810" stroke={BAJA} strokeWidth="5" />
    </>
  );
}

const garisJalan = <path d="M0 214H960" stroke="#e2e8f0" strokeWidth="4" strokeDasharray="44 36" />;

function DiJalan() {
  return (
    <>
      <g className="adegan-geser-kiri" style={{ '--jarak': '-800px', '--lama': '22s' }}>
        <Kota /><g transform="translate(800)"><Kota /></g>
      </g>
      <g className="adegan-geser-kiri" style={{ '--jarak': '-800px', '--lama': '9s' }}>
        {[60, 250, 470, 640, 860, 1050, 1270, 1440].map((x) => <Pohon key={x} x={x} s={x % 20 ? 0.85 : 1.1} />)}
      </g>
      <Jalan />
      <g className="adegan-geser-kiri" style={{ '--jarak': '-80px', '--lama': '0.7s' }}>{garisJalan}</g>
      {[[250, 96], [226, 128], [262, 160]].map(([x, y], i) => (
        <path key={y} className="adegan-angin" style={waktu(`${i * -0.35}s`)} d={`M${x} ${y}h38`} stroke={BAJA} strokeWidth="4" strokeLinecap="round" />
      ))}
      <ellipse cx="410" cy="203" rx="92" ry="5" fill={GELAP} opacity=".35" />
      <g transform="translate(410 202)"><Motor kurir paket /></g>
    </>
  );
}

function SiapDikirim() {
  return (
    <>
      <Kota /><Pohon x={150} /><Pohon x={640} s={1.1} />
      <Workshop /><Jalan />{garisJalan}
      <g className="adegan-mesin" transform="translate(500 202)"><Motor kurir /></g>
      <g transform="translate(352 202)"><Orang baju={KUNING} /></g>
      <g transform="translate(394 93)"><g className="adegan-muat"><Kardus /></g></g>
    </>
  );
}

function SerahTerima({ ambil }) {
  return (
    <>
      <Kota /><Pohon x={ambil ? 560 : 440} /><Pohon x={690} s={1.1} />
      {ambil ? <Workshop /> : <RumahPenerima />}
      <Jalan />{garisJalan}
      {!ambil && <g transform="translate(262 202)"><Motor /></g>}
      <g transform="translate(386 202)"><Orang baju={ambil ? KUNING : JAKET} helm={!ambil} /></g>
      <g transform="translate(478 202) scale(-1 1)"><Orang baju="#0f766e" melambai /></g>
      <g transform="translate(409 108)"><g className="adegan-serah"><Kardus /></g></g>
      <Lencana x={432} y={62} r={17} />
    </>
  );
}

function SiapDiambil() {
  return (
    <>
      <Kota /><Pohon x={540} /><Pohon x={690} s={1.1} />
      <Workshop /><Jalan />{garisJalan}
      <g transform="translate(400 202)"><Orang baju={KUNING} melambai /></g>
      <g transform="translate(422 108)"><g className="adegan-angkat"><Kardus /></g></g>
    </>
  );
}

/** Ilustrasi keadaan pengiriman, bukan posisi kurir. */
export function AdeganPengiriman({ ambil, siap, dikirim, diterima }) {
  let gambar = ambil ? <SiapDiambil /> : <SiapDikirim />;
  if (siap && diterima) gambar = <SerahTerima ambil={ambil} />;
  else if (siap && dikirim) gambar = <DiJalan />;

  return (
    <svg
      viewBox="0 0 800 228"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      data-diam={!siap || undefined}
      className={`adegan block w-full h-52 sm:h-auto sm:aspect-[800/228] rounded-xl bg-slate-100 ${siap ? '' : 'grayscale opacity-60'}`}
    >
      {gambar}
    </svg>
  );
}
