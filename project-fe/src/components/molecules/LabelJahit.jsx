import { Fragment, useId } from 'react';
import Logo from '../atoms/Logo';
import { IkonJarum } from '../atoms/ikon';

/** Lubang jahitan di tepi label, terisi benang sebanyak --jadi milik induknya, dengan jarum di ujungnya. */
export function TepiJahit() {
  const id = useId();
  return (
    <>
      <svg aria-hidden="true" className="label-tepi">
        <mask id={id} maskUnits="userSpaceOnUse" x="-10" y="-10" width="2000" height="2000">
          <rect width="100%" height="100%" rx="4" pathLength="1" className="label-jadi" />
        </mask>
        <rect width="100%" height="100%" rx="4" className="label-lubang" />
        <rect width="100%" height="100%" rx="4" className="label-jahitan" mask={`url(#${id})`} />
      </svg>
      <span aria-hidden="true" className="label-ujung"><IkonJarum /></span>
    </>
  );
}

/** Label kain yang ditulisi `judul` dan `baris`. Jahitan tepinya terisi sebanyak `terjahit`, dari 0 sampai 1. `logo` menaruh tanda merek di sampingnya. */
export default function LabelJahit({ judul, baris, terjahit = 1, logo, className = '' }) {
  return (
    <div aria-hidden="true" className={`label-kain ${className}`} style={{ '--jadi': terjahit, '--huruf': Math.max(9, judul.length) }}>
      <TepiJahit />
      {logo && <Logo className="label-logo" />}
      <p className="label-judul">
        {judul.split(' ').map((kata, k) => (
          <Fragment key={k}><span className="label-kata">{[...kata].map((h, i) => <span key={i + h} className="label-huruf">{h}</span>)}</span>{' '}</Fragment>
        ))}
      </p>
      <p className="label-baris">{baris}</p>
    </div>
  );
}
