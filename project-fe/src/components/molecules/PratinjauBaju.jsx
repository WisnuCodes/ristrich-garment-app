import { useEffect, useState } from 'react';
import { jenisProduk } from '../atoms/ikon';
import { gayaKain } from './AdeganLacak';

const BAHU = 'M-15-46-33-39-30-14V45Q0 49 30 45V-14L33-39 15-46';
const ROMPI = 'M-14-46-27-41-25-18-31-9V45Q0 49 31 45V-9L25-18 27-41 14-46';
const LENGAN = { pendek: 'M-33-39-53-12-37-2-30-14Z', panjang: 'M-33-39-53 32-40 37-30-10Z' };
const UJUNG = { pendek: 'M-50.5-14-35-4.5', panjang: 'M-52 27-39 32' };
const LEHER = { kaos: 'Q0-31-15-46Z', jersey: 'L0-28-15-46Z', rompi: 'L0-14-14-46Z', belakang: 'Q0-41-15-46Z' };
const KERAH = 'M-15-46-21-37-8-25 0-35 8-25 21-37 15-46Q0-37-15-46Z';
const KERAH_BELAKANG = 'M-15-46-17-39Q0-33 17-39L15-46Q0-41-15-46Z';

function Logo({ x, y, w, h = w, tulisan, benang = 'var(--jahitan)' }) {
  return (
    <g className="baju-logo" stroke={benang}>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="1.5" fill={benang} fillOpacity=".16" strokeWidth="1" strokeDasharray="2.4 1.8" />
      {tulisan
        ? <text x={x} y={y + 1.8} textAnchor="middle" fontSize="5" fontWeight="600" fill={benang} stroke="none">{tulisan}</text>
        : <path d={`M${x - 2} ${y + 2}l4-4M${x - 2} ${y - 2}l4 4`} strokeWidth="1" />}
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

  const rompi = jenis === 'rompi';
  const berkerah = ['kemeja', 'polo', 'jaket'].includes(jenis);
  const lengan = jenis === 'jaket' || tambahan.includes('lengan_panjang') ? 'panjang' : 'pendek';
  const badan = `${rompi ? ROMPI : BAHU}${belakang ? LEHER.belakang : LEHER[jenis] || LEHER.kaos}`;
  const reflektor = rompi || tambahan.includes('scotchlite');
  const [xLengan, yLengan] = lengan === 'panjang' ? [37.5, -8] : [41, -18];

  return (
    <figure className={className}>
      <svg viewBox="-58 -52 116 106" role="img" aria-label={`Gambaran ${kategori} tampak ${belakang ? 'belakang' : 'depan'}, warna ${warna || 'belum dipilih'}`}
        style={gayaKain(warna)} className="baju block w-full rounded-lg bg-slate-100">
        <g key={jenis} className="baju-ganti" stroke="#0f172a" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" fill="none">
          {!rompi && [1, -1].map((s) => (
            <g key={s} transform={`scale(${s} 1)`}>
              <path className="baju-kain" d={LENGAN[lengan]} fill="var(--kain-dua)" />
              <path d={UJUNG[lengan]} stroke="var(--jahitan-dua)" strokeWidth="1" strokeDasharray="2.4 1.8" />
            </g>
          ))}
          <path className="baju-kain" d={badan} fill="var(--kain)" />
          {jenis === 'jersey' && <path className="baju-kain" d="M-30-14V45L-22 46.6V0ZM30-14V45L22 46.6V0Z" fill="var(--kain-dua)" />}
          <path d={rompi ? 'M14 46.5V-4L25-18 31-9V45Z' : 'M14 46.5V-4L26-28 33-39 30-14V45Z'} fill="#000" fillOpacity=".08" stroke="none" />
          <g stroke="var(--jahitan)" strokeWidth="1">
            <path d={rompi ? 'M-31 41Q0 45 31 41' : 'M-30 41Q0 45 30 41'} strokeDasharray="2.4 1.8" />
            {!belakang && jenis === 'kaos' && <path d="M-17.5-44Q0-26.5 17.5-44" />}
            {!belakang && jenis === 'jersey' && <path d="M-17.5-44 0-24 17.5-44" />}
            {!belakang && ['kemeja', 'jaket', 'rompi'].includes(jenis) && <path d={`M0 ${rompi ? -14 : -33}V46`} strokeDasharray={jenis === 'jaket' ? '1 1' : undefined} strokeWidth={jenis === 'jaket' ? 2 : 1} />}
            {!belakang && jenis === 'polo' && <path d="M-3.5-32V-10H3.5V-32M0-25V-24.8M0-17V-16.8" />}
            {!belakang && jenis === 'jaket' && <path d="M-21 14-11 26M21 14 11 26" strokeWidth="1.5" />}
            {belakang && berkerah && <path d="M-31-28Q0-23 31-28" strokeDasharray="2.4 1.8" />}
          </g>
          {!belakang && jenis === 'kemeja' && (
            <path d="M3-24V38" stroke={tambahan.includes('kancing_logo') ? '#f59e0b' : 'var(--jahitan)'} strokeWidth={tambahan.includes('kancing_logo') ? 3.4 : 2.4} strokeDasharray="0 10.3" />
          )}
          {!belakang && tambahan.includes('saku_tambahan') && (
            <path className="baju-logo" d="M-23 16H-9V28L-16 31-23 28ZM9 16H23V28L16 31 9 28Z" stroke="var(--jahitan)" strokeWidth="1" />
          )}
          {berkerah && <path className="baju-kain" d={belakang ? KERAH_BELAKANG : KERAH} fill="var(--kain-dua)" />}
          {reflektor && <path className="baju-logo" d={rompi ? 'M-31 5H31M-31 33H31' : 'M-30 34H30'} stroke="#e2e8f0" strokeWidth="5" strokeLinecap="butt" />}
          {reflektor && <path className="baju-logo" d={rompi ? 'M-31 2.5H31M-31 7.5H31M-31 30.5H31M-31 35.5H31' : 'M-30 31.5H30M-30 36.5H30'} strokeWidth=".6" />}
        </g>
        <g fill="none">
          {!belakang && bordir.includes('dada_kiri') && <Logo x={16} y={-9} w={9} />}
          {!belakang && bordir.includes('dada_kanan') && <Logo x={-16} y={-9} w={9} />}
          {!belakang && sablon.includes('depan') && <Logo x={0} y={15} w={32} h={18} tulisan="Sablon" />}
          {belakang && bordir.includes('punggung') && <Logo x={0} y={-10} w={32} h={14} tulisan="Bordir" />}
          {belakang && sablon.includes('belakang') && <Logo x={0} y={16} w={34} h={20} tulisan="Sablon" />}
          {!rompi && [['lengan_kiri', belakang ? -1 : 1], ['lengan_kanan', belakang ? 1 : -1]].map(([id, s]) => (
            (bordir.includes(id) || sablon.includes('lengan')) && <Logo key={id} x={s * xLengan} y={yLengan} w={7} benang="var(--jahitan-dua)" />
          ))}
        </g>
      </svg>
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
