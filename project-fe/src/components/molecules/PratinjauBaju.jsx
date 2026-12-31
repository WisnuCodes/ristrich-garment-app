import { useEffect, useState } from 'react';
import { jenisProduk } from '../atoms/ikon';
import { gayaKain } from './AdeganLacak';
import Busana from './Busana';

function Logo({ x, y, w, h = w, tulisan }) {
  return (
    <g className="baju-logo" stroke="var(--jahitan)">
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="4" fill="var(--kain)" />
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="4" fill="var(--jahitan)" fillOpacity=".2" strokeWidth="2" strokeDasharray="6 4" />
      {tulisan
        ? <text x={x} y={y + 6} textAnchor="middle" fontSize="18" fontWeight="600" fill="var(--jahitan)" stroke="none">{tulisan}</text>
        : <path d={`M${x - 6} ${y + 6}l12-12M${x - 6} ${y - 6}l12 12`} strokeWidth="2.4" />}
    </g>
  );
}

/** Titik kosong yang bisa diketuk. Pilihan yang sama ada di kotak centang, jadi pembaca layar melewatinya. */
function Titik({ x, y, onClick }) {
  return (
    <g className="baju-titik" onClick={onClick}>
      <circle cx={x} cy={y} r="27" fill="transparent" />
      <circle cx={x} cy={y} r="13" fill="var(--kain)" stroke="var(--jahitan)" strokeWidth="2" strokeDasharray="4 3" />
      <path d={`M${x - 5} ${y}h10M${x} ${y - 5}v10`} stroke="var(--jahitan)" strokeWidth="2.2" strokeLinecap="round" />
    </g>
  );
}

/** Baju dengan bordir dan sablonnya. Kiri dan kanan mengikuti orang yang memakainya. */
export function BajuBertitik({ jenis, kategori, warna, belakang, bordir, sablon, tambahan, onTitik, ...props }) {
  const [xLengan, yLengan] = jenis === 'jaket' || tambahan.includes('lengan_panjang') ? [122, 210] : [120, 176];

  // Kiri pemakai ada di kanan gambar tampak depan, dan sebaliknya di tampak belakang.
  const s = belakang ? -1 : 1;
  const titik = [
    ...(belakang ? [{ id: 'punggung', x: 200, y: 150, w: 112, h: 50, tulisan: 'Bordir' }] : [{ id: 'dada_kiri', x: 240, y: 136, w: 30 }, { id: 'dada_kanan', x: 160, y: 136, w: 30 }]),
    ...(jenis === 'rompi' ? [] : [{ id: 'lengan_kiri', x: 200 + s * xLengan, y: yLengan, w: 24 }, { id: 'lengan_kanan', x: 200 - s * xLengan, y: yLengan, w: 24 }]),
  ];

  return (
    <Busana jenis={jenis} warna={warna} belakang={belakang} tambahan={tambahan} logo={false}
      label={`Gambaran ${kategori} tampak ${belakang ? 'belakang' : 'depan'}, warna ${warna || 'belum dipilih'}`} {...props}>
      {!belakang && sablon.includes('depan') && <Logo x={200} y={258} w={112} h={64} tulisan="Sablon" />}
      {belakang && sablon.includes('belakang') && <Logo x={200} y={250} w={120} h={72} tulisan="Sablon" />}
      {titik.map(({ id, ...letak }) => {
        if (!bordir.includes(id) && !(sablon.includes('lengan') && id.startsWith('lengan'))) {
          return onTitik && <Titik key={id} {...letak} onClick={() => onTitik(id)} />;
        }
        return <g key={id} className={onTitik && 'cursor-pointer'} onClick={onTitik && (() => onTitik(id))}><Logo {...letak} /></g>;
      })}
    </Busana>
  );
}

/** Gambaran letak dan warna, bukan mockup. */
export default function PratinjauBaju({ kategori, warna, bordir, sablon, tambahan, onTitik, className = '' }) {
  const adaDiBelakang = bordir.includes('punggung') || sablon.includes('belakang');
  const [belakang, setBelakang] = useState(adaDiBelakang);
  useEffect(() => setBelakang(adaDiBelakang), [adaDiBelakang]);

  const jenis = jenisProduk(kategori);
  if (!jenis) return null;

  return (
    <figure className={className}>
      <div className="baju-panggung rounded-lg p-3" style={gayaKain(warna)}>
        <BajuBertitik {...{ jenis, kategori, warna, belakang, bordir, sablon, tambahan, onTitik }} viewBox="20 8 360 392" className="block w-full" />
      </div>
      <figcaption className="mt-2 flex rounded-lg bg-slate-200 p-0.5 text-xs font-semibold">
        {['Depan', 'Belakang'].map((sisi, i) => (
          <button key={sisi} type="button" aria-pressed={belakang === Boolean(i)} onClick={() => setBelakang(Boolean(i))}
            className="min-h-9 flex-1 rounded-md text-slate-700 hover:text-slate-950 aria-pressed:bg-white aria-pressed:text-slate-950">
            {sisi}
          </button>
        ))}
      </figcaption>
    </figure>
  );
}
