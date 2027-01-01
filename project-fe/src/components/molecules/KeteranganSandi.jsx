import { IkonCek } from '../atoms/ikon';

const MINIMAL = 8;

/** Sisa karakter sampai kata sandi cukup panjang. */
export function PanjangSandi({ sandi }) {
  const kurang = Math.max(0, MINIMAL - sandi.length);
  return (
    <span className="sandi-panjang" data-cukup={!kurang || undefined}>
      <i aria-hidden="true">{Array.from({ length: MINIMAL }, (_, n) => <b key={n} data-isi={n < sandi.length || undefined} />)}</i>
      {!sandi ? `Minimal ${MINIMAL} karakter.` : kurang ? `Kurang ${kurang} karakter` : 'Sudah cukup'}
    </span>
  );
}

/** Kecocokan dengan kata sandi di atasnya. Selama ketikannya masih searah, belum dianggap salah. */
export function CocokSandi({ sandi, ulangan }) {
  if (!ulangan || !sandi) return 'Ketik sekali lagi.';
  if (sandi === ulangan) return <span className="sandi-cocok"><IkonCek aria-hidden="true" />Sudah sama</span>;
  return sandi.startsWith(ulangan) ? 'Lanjutkan.' : 'Belum sama dengan kata sandi di atas.';
}
