import { useId } from 'react';

const T = '#fff';
const G = '#000';

/** Anyaman tiap kain dari dekat. Ukuran kotak pola dalam satuan gambar. */
const ANYAMAN = {
  drill: [16, <>
    <path d="M-4 4 4-4M0 16 16 0M12 20 20 12" stroke={G} strokeOpacity=".26" strokeWidth="3.5" />
    <path d="M-4 9 9-4M5 16 16 5" stroke={T} strokeOpacity=".3" strokeWidth="2.5" />
  </>],
  polos: [12, <>
    <path d="M0 0H6V6H0ZM6 6H12V12H6Z" fill={T} fillOpacity=".17" />
    <path d="M0 3H6M6 9H12M9 0V6M3 6V12" stroke={G} strokeOpacity=".3" strokeWidth="1" />
  </>],
  pique: [20, <>
    <path d="M10 1 19 10 10 19 1 10Z" fill={G} fillOpacity=".3" />
    <path d="M10 5 15 10 10 15 5 10Z" fill={G} fillOpacity=".22" />
    <path d="M0 10 10 0 20 10M0 10 10 20 20 10" fill="none" stroke={T} strokeOpacity=".34" strokeWidth="2.5" />
  </>],
  ribstop: [32, <>
    <path d="M4 0V32M8 0V32M12 0V32M16 0V32M20 0V32M24 0V32M28 0V32M0 4H32M0 8H32M0 12H32M0 16H32M0 20H32M0 24H32M0 28H32" stroke={G} strokeOpacity=".17" strokeWidth="1" />
    <path d="M0 0V32M0 0H32" stroke={G} strokeOpacity=".4" strokeWidth="6" />
    <path d="M0 0V32M0 0H32" stroke={T} strokeOpacity=".45" strokeWidth="2" />
  </>],
  rajut: [14, <>
    <path d="M0-3 7 5 14-3M0 4 7 12 14 4M0 11 7 19 14 11" fill="none" stroke={G} strokeOpacity=".26" strokeWidth="3" />
    <path d="M0 0 7 8 14 0M0 7 7 15 14 7" fill="none" stroke={T} strokeOpacity=".45" strokeWidth="2" />
  </>],
};

/** Anyaman dari nama kainnya. Kain baru dari admin yang tidak dikenal tampil sebagai tenun polos. */
export const anyamanKain = (nama = '') => [
  [/ribstop|ripstop/i, 'ribstop'],
  [/drill/i, 'drill'],
  [/pique|lacoste|honeycomb|waffle/i, 'pique'],
  [/combed|bamboo|supima|fleece|terry|dryfit|serena/i, 'rajut'],
].find(([pola]) => pola.test(nama))?.[1] || 'polos';

export default function Tenunan({ anyaman, warna, className = '' }) {
  const id = useId().replace(/:/g, '');
  const [ukuran, isi] = ANYAMAN[anyaman];
  return (
    <svg aria-hidden="true" className={className} style={{ backgroundColor: warna }}>
      <defs><pattern id={id} width={ukuran} height={ukuran} patternUnits="userSpaceOnUse">{isi}</pattern></defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
