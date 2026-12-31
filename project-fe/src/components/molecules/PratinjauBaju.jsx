import { useEffect, useState } from 'react';
import { jenisProduk } from '../atoms/ikon';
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

/** Gambaran letak dan warna, bukan mockup. Kiri dan kanan mengikuti orang yang memakainya. */
export default function PratinjauBaju({ kategori, warna, bordir, sablon, tambahan, className = '' }) {
  const adaDiBelakang = bordir.includes('punggung') || sablon.includes('belakang');
  const [belakang, setBelakang] = useState(adaDiBelakang);
  useEffect(() => setBelakang(adaDiBelakang), [adaDiBelakang]);

  const jenis = jenisProduk(kategori);
  if (!jenis) return null;

  const [xLengan, yLengan] = jenis === 'jaket' || tambahan.includes('lengan_panjang') ? [122, 210] : [120, 176];

  return (
    <figure className={className}>
      <div className="rounded-lg bg-slate-100 p-3">
        <Busana jenis={jenis} warna={warna} belakang={belakang} tambahan={tambahan} logo={false} viewBox="20 8 360 392" className="block w-full"
          label={`Gambaran ${kategori} tampak ${belakang ? 'belakang' : 'depan'}, warna ${warna || 'belum dipilih'}`}>
          {!belakang && bordir.includes('dada_kiri') && <Logo x={240} y={136} w={30} />}
          {!belakang && bordir.includes('dada_kanan') && <Logo x={160} y={136} w={30} />}
          {!belakang && sablon.includes('depan') && <Logo x={200} y={258} w={112} h={64} tulisan="Sablon" />}
          {belakang && bordir.includes('punggung') && <Logo x={200} y={150} w={112} h={50} tulisan="Bordir" />}
          {belakang && sablon.includes('belakang') && <Logo x={200} y={250} w={120} h={72} tulisan="Sablon" />}
          {jenis !== 'rompi' && [['lengan_kiri', belakang ? -1 : 1], ['lengan_kanan', belakang ? 1 : -1]].map(([id, s]) => (
            (bordir.includes(id) || sablon.includes('lengan')) && <Logo key={id} x={200 + s * xLengan} y={yLengan} w={24} />
          ))}
        </Busana>
      </div>
      <figcaption className="mt-2 flex rounded-lg bg-slate-100 p-0.5 text-xs font-semibold">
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
