import { useId } from 'react';
import { gayaKain } from './AdeganLacak';

const BADAN = 'M162 48C146 57 126 65 106 74C115 104 122 134 121 170C119 240 118 312 114 380Q200 394 286 380C282 312 281 240 279 170C278 134 285 104 294 74C274 65 254 57 238 48';
const PENDEK = 'M106 74C80 86 66 112 56 150C50 172 45 190 40 208C60 221 84 228 106 230C109 210 113 190 121 170C122 134 115 104 106 74Z';
const PANJANG = 'M106 74C84 86 76 118 69 160C59 226 50 290 43 344Q61 353 81 354C92 296 108 232 121 170C122 134 115 104 106 74Z';
const LEHER_BULAT = 'Q200 98 162 48Z';
const LEHER_V = 'L200 98 162 48Z';
const ROMPI = 'M164 46C152 51 141 55 129 60C134 98 130 134 106 170L108 384Q200 396 292 384L294 170C270 134 266 98 271 60C259 55 248 51 236 46L200 148Z';
const LEHER_BELAKANG = 'Q200 60 162 48Z';
const ROMPI_BELAKANG = ROMPI.replace('L200 148Z', 'Q200 58 164 46Z');
const LIPATAN = 'M121 178C132 206 130 238 122 262C140 236 142 204 121 178ZM279 178C268 206 270 238 278 262C260 236 258 204 279 178ZM150 380C158 338 156 304 146 276C168 304 172 342 164 383ZM250 380C242 338 244 304 254 276C232 304 228 342 236 383Z';

const KERAH = (
  <>
    <path className="busana-kain" d="M162 48Q200 26 238 48Q222 40 200 40T162 48Z" />
    <path className="busana-kain" d="M162 47C156 54 152 62 149 72L180 99 200 72C184 68 170 59 162 47Z" />
    <path className="busana-kain" d="M238 47C244 54 248 62 251 72L220 99 200 72C216 68 230 59 238 47Z" />
    <path className="busana-jelujur" d="M155 71 179 92 193 74M245 71 221 92 207 74" />
  </>
);
const SAKU = (x) => (
  <g key={x}>
    <path className="busana-garis" d={`M${x} 172H${x + 42}V212L${x + 21} 220 ${x} 212Z`} />
    <path className="busana-kain" d={`M${x - 2} 168H${x + 44}V180L${x + 21} 189 ${x - 2} 180Z`} />
    <circle className="busana-kancing" cx={x + 21} cy="182" r="2.4" />
  </g>
);
const kancing = (daftar) => daftar.map((y) => <circle key={y} className="busana-kancing" cx="200" cy={y} r="3" />);

const KERAH_BELAKANG = <path className="busana-kain" d="M162 48Q200 26 238 48L244 60Q200 78 156 60Z" />;
const REFLEKTOR = (
  <>
    <path className="busana-pita" d="M100 322H300" />
    <path className="busana-pita-tepi" d="M100 313H300M100 331H300" />
  </>
);
const SAKU_BAWAH = <path className="busana-garis" d="M134 262H180V312L157 322 134 312ZM220 262H266V312L243 322 220 312Z" />;

/** Potongan tiap jenis pakaian. `rinci` ikut badan, `atas` dirakit terakhir. */
const JENIS = {
  kemeja: {
    badan: `${BADAN}${LEHER_BULAT}`,
    lengan: PENDEK,
    rinci: (
      <>
        <path className="busana-garis" d="M191 88V386M209 88V386" />
        {kancing([118, 160, 202, 244, 286, 328])}
        {SAKU(140)}{SAKU(218)}
        <path className="busana-kain" d="M109 78 150 60 155 70 115 92Z" />
        <path className="busana-kain" d="M291 78 250 60 245 70 285 92Z" />
      </>
    ),
    atas: KERAH,
    belakang: KERAH_BELAKANG,
  },
  polo: {
    badan: `${BADAN}${LEHER_BULAT}`,
    lengan: PENDEK,
    rinci: <><path className="busana-garis" d="M191 84V156H209V84" />{kancing([112, 136])}</>,
    atas: KERAH,
    belakang: KERAH_BELAKANG,
  },
  kaos: {
    badan: `${BADAN}${LEHER_BULAT}`,
    lengan: PENDEK,
    atas: <path className="busana-kain" d="M162 48Q200 98 238 48L247 53Q200 118 153 53Z" />,
  },
  jersey: {
    badan: `${BADAN}${LEHER_V}`,
    lengan: PENDEK,
    rinci: (
      <>
        <path fill="#fff" fillOpacity=".2" d="M121 170C119 240 118 312 114 380L136 384C136 300 134 230 121 170ZM279 170C281 240 282 312 286 380L264 384C264 300 266 230 279 170Z" />
        <path fill="#fff" fillOpacity=".12" d="M118 262 282 190V214L118 286ZM117 304 282 232V244L117 316Z" />
        <text x="200" y="232" textAnchor="middle" fontSize="66" fontWeight="700" fill="var(--jahitan)">10</text>
      </>
    ),
    atas: <path className="busana-kain" d="M162 48 200 98 238 48 246 52 200 114 154 52Z" />,
  },
  jaket: {
    badan: `${BADAN}${LEHER_BULAT}`,
    lengan: PANJANG,
    rinci: (
      <>
        <path className="busana-garis" d="M200 92V389M196 92V389M204 92V389M115 356Q200 370 285 356" />
        <path className="busana-garis" d="M138 342V292L164 254H188V346ZM262 342V292L236 254H212V346Z" />
        <path className="busana-rusuk" d="M117 372Q200 386 283 372" />
      </>
    ),
    atas: (
      <>
        <path className="busana-kain" d="M154 54C136 4 264 4 246 54C240 86 216 104 200 112C184 104 160 86 154 54Z" />
        <path fill="#000" fillOpacity=".34" d="M168 54C160 24 240 24 232 54C226 76 212 88 200 94C188 88 174 76 168 54Z" />
        <path className="busana-tali" d="M187 102C184 122 188 140 184 160M213 102C216 122 212 140 216 160" />
      </>
    ),
    belakang: <path className="busana-kain" d="M154 54C136 4 264 4 246 54C250 92 226 116 200 118 174 116 150 92 154 54Z" />,
  },
  rompi: {
    badan: ROMPI,
    rinci: (
      <>
        <path className="busana-garis" d="M200 148V391M126 252H176V288H126ZM224 252H274V288H224Z" />
        <path className="busana-pita" d="M147 54V218M253 54V218M107 228H293M108 326H292" />
        <path className="busana-pita-tepi" d="M138 56V218M156 50V218M244 50V218M262 56V218M107 219H293M107 237H293M108 317H292M108 335H292" />
      </>
    ),
    atas: <path className="busana-jelujur" d="M160 52 200 160 240 52" />,
  },
};
const TANPA = [];
export const WARNA_JENIS = { kemeja: 'Khaki', kaos: 'Hitam', polo: 'Maroon', jaket: 'Abu Tua', rompi: 'Oranye Safety', jersey: 'Biru Benhur' };

/** Garis ukuran dalam cm. Bawaannya size L, sama dengan SIZE_CHART. */
export function Ukuran({ lebar = 54, panjang = 72 }) {
  return (
    <g className="busana-ukuran" fill="none" stroke="#f59e0b" strokeWidth="1.6">
      <path d="M114 418H286M114 411V425M286 411V425M372 50V384M365 50H379M365 384H379" />
      <text x="200" y="440" textAnchor="middle">Lebar {lebar} cm</text>
      <text transform="translate(394 217) rotate(-90)" textAnchor="middle">Panjang {panjang} cm</text>
    </g>
  );
}

/**
 * Pola bertingkat: garis semua ukuran bertumpuk di bahu, baju ukuran terpilih di bawahnya.
 * Gambar dasarnya size L, jadi ukuran lain diskalakan dari angka L di `daftar`.
 */
export function PolaBertingkat({ jenis, warna, daftar, ukuran, label }) {
  const acuan = daftar.find((u) => u.size === 'L');
  const skala = (u) => [u.dada / acuan.dada, u.badan / acuan.badan];
  const pilih = daftar.find((u) => u.size === ukuran);
  const [sx, sy] = skala(pilih);
  const { badan, lengan } = JENIS[jenis];
  const [kiri, kanan, bawah] = [200 - 86 * sx, 200 + 86 * sx, 48 + 334 * sy];
  const kotak = '-20 10 440 440';
  return (
    <div role="img" aria-label={label} className="pola" style={gayaKain(warna)}>
      <Busana jenis={jenis} warna={warna} viewBox={kotak} className="pola-baju" style={{ ...gayaKain(warna), transform: `scale(${sx}, ${sy})` }} />
      <svg viewBox={kotak} aria-hidden="true">
        {daftar.map((u, i) => {
          const [x, y] = skala(u);
          return (
            <g key={u.size} className="pola-garis" data-pilih={u.size === ukuran || undefined} data-dalam={u.dada < pilih.dada || undefined} style={{ '--i': i }} transform={`translate(200 48) scale(${x} ${y}) translate(-200 -48)`}>
              <path pathLength="1" d={badan} />
              {lengan && <><path pathLength="1" d={lengan} /><path pathLength="1" d={lengan} transform="translate(400 0) scale(-1 1)" /></>}
            </g>
          );
        })}
        <g key={ukuran} className="busana-ukuran" fill="none" strokeWidth="1.6">
          <path d={`M${kiri} 424H${kanan}M${kiri} 417V431M${kanan} 417V431M402 48V${bawah}M395 48H409M395 ${bawah}H409`} />
          <text x="200" y="444" textAnchor="middle">Lebar {pilih.dada} cm</text>
          <text transform={`translate(390 ${bawah - 60}) rotate(-90)`} textAnchor="middle">Panjang {pilih.badan} cm</text>
        </g>
      </svg>
    </div>
  );
}

/**
 * Gambar pakaian tampak depan. `tahap` 0-4 mengikuti alur produksi: sketsa kapur, potongan kain,
 * bordir, dijahit, lolos QC. Tahap yang tidak diisi berarti pakaian sudah jadi.
 * `children` digambar di atas pakaian, dengan ukuran kotak 400 x 440.
 */
export default function Busana({ jenis, warna, tahap = 4, gantungan = false, logo = true, belakang = false, tambahan = TANPA, label, className = '', children, ...props }) {
  const id = useId().replace(/:/g, '');
  const pola = JENIS[jenis];
  const lengan = pola?.lengan && (tambahan.includes('lengan_panjang') ? PANJANG : pola.lengan);
  const rompi = jenis === 'rompi';
  const badan = !pola || !belakang ? pola?.badan : rompi ? ROMPI_BELAKANG : `${BADAN}${LEHER_BELAKANG}`;

  return (
    <svg viewBox="0 0 400 440" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      data-tahap={tahap} style={gayaKain(warna)} data-kancing={tambahan.includes('kancing_logo') || undefined} className={`busana overflow-visible ${className}`} {...props}>
      <defs>
        <pattern id={`${id}tenun`} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M-1 1 1-1M0 5 5 0M4 6 6 4" stroke="#fff" strokeOpacity=".13" strokeWidth=".9" />
          <path d="M-1 3.5 3.5-1M1.5 6 6 1.5" stroke="#000" strokeOpacity=".07" strokeWidth=".9" />
        </pattern>
        {pola && <clipPath id={`${id}badan`}><path d={badan} /></clipPath>}
      </defs>
      {gantungan && (
        <path d="M200 34V22C200 14 213 12 213 2S198-10 195 0M200 34 140 64M200 34 260 64" fill="none" stroke="#64748b" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {pola && (
        <g key={jenis} className="busana-rakit">
          {lengan && [1, -1].map((s) => (
            <g key={s} transform={s < 0 ? 'translate(400 0) scale(-1 1)' : undefined}>
              <g className="busana-bagian busana-lengan">
                <path className="busana-kain" d={lengan} />
                <path className="busana-bayang" d={lengan === PENDEK
                  ? 'M121 170C113 190 109 210 106 230L90 228C94 200 104 180 121 170Z'
                  : 'M121 170C108 232 92 296 81 354L68 353C78 290 92 220 121 170Z'} />
                <path className="busana-tenun" d={lengan} fill={`url(#${id}tenun)`} />
                <path className="busana-jelujur" d={lengan === PENDEK ? 'M43 198C62 210 86 217 107 219M44 194C63 206 87 213 108 215' : 'M46 326Q64 334 84 335'} />
              </g>
            </g>
          ))}
          {!rompi && !belakang && jenis !== 'jaket' && (
            <path className="busana-bagian busana-leher" d={`M162 48Q200 ${pola.belakang ? 30 : 62} 238 48${jenis === 'jersey' ? LEHER_V : LEHER_BULAT}`} />
          )}
          <g className="busana-bagian busana-badan">
            <path className="busana-kain" d={badan} />
            <g clipPath={`url(#${id}badan)`}>
              <path className="busana-bayang" d={LIPATAN} />
              <path className="busana-bayang" d="M236 40H300V400H272C268 300 262 200 266 130Z" />
            </g>
            <path className="busana-tenun" d={badan} fill={`url(#${id}tenun)`} />
            <g clipPath={`url(#${id}badan)`} className="busana-rinci">
              {belakang && rompi && <path className="busana-pita" d="M147 40V218M253 40V218M107 228H293M108 326H292" />}
              {!belakang && pola.rinci}
              {!belakang && tambahan.includes('saku_tambahan') && SAKU_BAWAH}
              {!rompi && tambahan.includes('scotchlite') && REFLEKTOR}
            </g>
          </g>
          <g className="busana-jahit busana-jelujur">
            {lengan && <path d="M112 78C120 106 127 136 126 172C125 190 124 240 122 300M288 78C280 106 273 136 274 172C275 190 276 240 278 300" />}
            {jenis !== 'jaket' && <path d={rompi ? 'M108 374Q200 386 292 374' : 'M115 368Q200 382 285 368M115 372Q200 386 285 372'} />}
          </g>
          <g className="busana-bagian busana-atas">{belakang ? pola.belakang : pola.atas}</g>
          {logo && (
            <g transform={rompi ? 'translate(-12 52)' : undefined}>
              <g className="busana-bordir">
                <path d="M240 118 254 123V135C254 145 248 151 240 154 232 151 226 145 226 135V123Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.6" />
                <path d="M232 132 246 126M231 138 249 130M233 143 248 136M236 148 245 144" stroke="#78350f" strokeWidth="1.8" strokeLinecap="round" />
              </g>
            </g>
          )}
        </g>
      )}
      {children}
    </svg>
  );
}
