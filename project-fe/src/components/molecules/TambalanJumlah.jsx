import { useId } from 'react';
import { IkonJarum } from '../atoms/ikon';
import Tenunan from './Tenunan';

/** Jumlah pcs di atas potongan kain yang dijahitkan ke judul. Angkanya berputar dari nol. */
export default function TambalanJumlah({ jumlah }) {
  const id = useId();
  return (
    <span className="tambalan">
      <span aria-hidden="true" className="tambalan-kain"><Tenunan anyaman="drill" warna="#f59e0b" className="h-full w-full" /></span>
      <span className="sr-only">{jumlah}</span>
      {[...String(jumlah)].map((angka, i) => (
        <span key={i} aria-hidden="true" className="tambalan-angka" data-angka={angka} style={{ '--i': i, '--d': angka }} />
      ))} pcs
      <svg aria-hidden="true" className="tambalan-tepi">
        <mask id={id} maskUnits="userSpaceOnUse" x="-10" y="-10" width="2000" height="2000"><rect width="100%" height="100%" rx="3" pathLength="1" className="tambalan-jadi" /></mask>
        <rect width="100%" height="100%" rx="3" className="tambalan-benang" mask={`url(#${id})`} />
      </svg>
      <span aria-hidden="true" className="tambalan-jarum"><IkonJarum /></span>
    </span>
  );
}
