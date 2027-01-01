import { Fragment, useId } from 'react';
import Kata from '../atoms/Kata';
import Tenunan from '../molecules/Tenunan';
import './galat.css';

const NOL = 'M60 0C100 0 116 40 116 90S100 180 60 180S4 140 4 90S20 0 60 0';
const EMPAT = 'M86 180V0L0 122H116';
const TIGA = 'M8 24C24 0 104 -10 104 44C104 80 70 86 50 86C76 86 114 92 114 134C114 188 28 192 4 154';
const LIMA = 'M104 0H22L14 78C34 62 112 60 112 120C112 186 34 192 6 156';
const OMBAK = 'M0 90C40 10 80 10 120 90S200 170 240 90S320 10 360 90S440 170 440 90';

/** Tiap bordiran: pola kapurnya, lalu jalur yang sempat terjahit sebelum benangnya putus di titik `putus`. */
const BORDIRAN = {
  404: { nama: 'Galat 404', pola: [EMPAT, NOL, EMPAT], terakhir: 'M86 180V0L0 122H34', putus: [34, 122] },
  403: { nama: 'Galat 403', pola: [EMPAT, NOL, TIGA], terakhir: 'M8 24C24 0 104 -10 104 44C104 80 70 86 50 86', putus: [50, 86] },
  500: { nama: 'Galat 500', pola: [LIMA, NOL, NOL], terakhir: 'M60 0C100 0 116 40 116 90', putus: [116, 90] },
  putus: { nama: 'Sambungan terputus', pola: [OMBAK], terakhir: 'M0 90C40 10 80 10 120 90S200 170 216 138', putus: [216, 138] },
};

/** Potongan kain contoh. Bordirannya berhenti di tengah karena benangnya putus, jarumnya tinggal menggantung. */
function KainPutus({ kode }) {
  const id = useId().replace(/:/g, '');
  const { nama, pola, terakhir, putus } = BORDIRAN[kode];
  const akhir = pola.length - 1;
  return (
    <div role="img" aria-label={nama} className="galat-kain">
      <Tenunan anyaman="drill" warna="#1e3a5f" className="galat-tenun" />
      <svg aria-hidden="true" viewBox="0 0 520 300" className="galat-bordir">
        {pola.map((d, i) => {
          const jalur = i === akhir ? terakhir : d;
          return (
            <Fragment key={i}>
              <g transform={`translate(${pola.length === 1 ? 40 : 40 + i * 162} 44)`}>
                <path d={d} className="galat-kapur" />
                <mask id={`${id}${i}`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="500" height="260">
                  <path d={jalur} pathLength="1" className="galat-buka" style={{ '--i': i }} />
                </mask>
                <path d={jalur} className="galat-benang" mask={`url(#${id}${i})`} />
                {i === akhir && (
                  <g transform={`translate(${putus.join(' ')})`}>
                    <g className="galat-jarum" style={{ '--i': akhir }}>
                      <path d="M0 0C14 16-10 30 2 52" className="galat-ekor" />
                      <path d="M2 50V98" className="galat-batang" />
                      <path d="M2 54V61" className="galat-lubang" />
                    </g>
                  </g>
                )}
              </g>
            </Fragment>
          );
        })}
      </svg>
    </div>
  );
}

/** Isi semua halaman galat. `aksi` berisi tombol; benang dari kain disambung sampai ke tombol pertamanya. */
export default function HalamanGalat({ kode = '404', judul, aksi, children }) {
  return (
    <section className="galat" style={{ '--n': BORDIRAN[kode].pola.length }}>
      <KainPutus kode={kode} />
      <div className="galat-isi">
        <h1 className="kata-muat font-display text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-5xl"><Kata>{judul}</Kata></h1>
        <div className="mt-4 max-w-lg text-base leading-relaxed text-slate-700">{children}</div>
        <div className="galat-aksi">{aksi}</div>
      </div>
    </section>
  );
}
