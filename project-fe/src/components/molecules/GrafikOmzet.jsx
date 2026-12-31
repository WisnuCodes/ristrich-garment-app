import { useEffect, useRef, useState } from 'react';
import { formatRupiah } from '../../constants/orderOptions';
import { namaBulan } from '../../utils/formatters';

const TINGGI = 260;
const TEPI = { atas: 28, kanan: 20, bawah: 30, kiri: 58 };
const ringkas = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 });

/** Jarak antar garis sumbu dibulatkan ke 1, 2, 2,5, atau 5 kali pangkat sepuluh. */
function langkahSumbu(maks) {
  const kasar = maks / 4;
  const pangkat = 10 ** Math.floor(Math.log10(kasar));
  return pangkat * [1, 2, 2.5, 5, 10].find((k) => k * pangkat >= kasar);
}

/** Garis omzet per bulan, tergambar dari kiri ke kanan. Angka lengkapnya ada di tabel halaman laporan. */
export default function GrafikOmzet({ data }) {
  const wadah = useRef(null);
  const [lebar, setLebar] = useState(0);
  const [pilih, setPilih] = useState(null);

  useEffect(() => {
    const amati = new ResizeObserver(([e]) => setLebar(e.contentRect.width));
    amati.observe(wadah.current);
    return () => amati.disconnect();
  }, []);

  const langkah = langkahSumbu(Math.max(...data.map((d) => d.omzet)));
  const puncak = data.reduce((a, d, i) => (d.omzet > data[a].omzet ? i : a), 0);
  const garis = Math.ceil(data[puncak].omzet / langkah);
  const bidang = TINGGI - TEPI.atas - TEPI.bawah;
  const dasar = TINGGI - TEPI.bawah;
  const x = (i) => TEPI.kiri + ((i + 0.5) * (lebar - TEPI.kiri - TEPI.kanan)) / 12;
  const y = (n) => dasar - (n / (garis * langkah)) * bidang;
  const jalur = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)} ${y(d.omzet)}`).join('');
  const aktif = data[pilih];

  const tunjuk = (e) => {
    const { left } = wadah.current.getBoundingClientRect();
    const i = Math.round(((e.clientX - left - TEPI.kiri) * 12) / (lebar - TEPI.kiri - TEPI.kanan) - 0.5);
    setPilih(Math.min(data.length - 1, Math.max(0, i)));
  };
  const tombol = (e) => {
    const geser = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!geser) return;
    e.preventDefault();
    setPilih((i) => Math.min(data.length - 1, Math.max(0, (i ?? data.length - 1) + geser)));
  };

  return (
    <div ref={wadah} tabIndex={0} role="group" aria-label="Grafik omzet per bulan. Tekan panah kiri atau kanan untuk membaca tiap bulan."
      onPointerMove={tunjuk} onPointerDown={tunjuk} onPointerLeave={() => setPilih(null)} onKeyDown={tombol} onBlur={() => setPilih(null)}
      className="relative touch-pan-y rounded-lg" style={{ height: TINGGI }}>
      {lebar > 0 && (
        <>
          <svg aria-hidden="true" width={lebar} height={TINGGI} className="absolute inset-0">
            {Array.from({ length: garis + 1 }, (_, i) => (
              <g key={i}>
                <line x1={TEPI.kiri} x2={lebar - TEPI.kanan} y1={y(i * langkah)} y2={y(i * langkah)} stroke={i ? '#e8eaec' : '#94a3b8'} />
                <text x={TEPI.kiri - 10} y={y(i * langkah) + 4} textAnchor="end" className="fill-slate-600 text-xs tabular-nums">{ringkas.format(i * langkah)}</text>
              </g>
            ))}
            {Array.from({ length: 12 }, (_, i) => (lebar > 520 || i % 2 === 0) && (
              <text key={i} x={x(i)} y={TINGGI - 8} textAnchor="middle" className={`text-xs ${i === pilih ? 'fill-slate-950 font-semibold' : 'fill-slate-600'}`}>
                {namaBulan(`${data[0].bulan.slice(0, 5)}${String(i + 1).padStart(2, '0')}`, 'short')}
              </text>
            ))}
            {aktif && <line x1={x(pilih)} x2={x(pilih)} y1={TEPI.atas} y2={dasar} stroke="#64748b" />}
          </svg>
          <svg aria-hidden="true" width={lebar} height={TINGGI} className="grafik-gambar absolute inset-0" fill="none">
            <path d={`${jalur}L${x(data.length - 1)} ${dasar}L${x(0)} ${dasar}z`} fill="#b45309" fillOpacity="0.1" />
            <path d={jalur} stroke="#b45309" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            {[...new Set([puncak, data.length - 1, pilih ?? puncak])].map((i) => (
              <circle key={i} cx={x(i)} cy={y(data[i].omzet)} r={i === pilih ? 6 : 4.5} fill="#b45309" stroke="#fff" strokeWidth="2" />
            ))}
            {!aktif && (
              <text x={x(puncak)} y={y(data[puncak].omzet) - 12} textAnchor={puncak === 0 ? 'start' : puncak === 11 ? 'end' : 'middle'} className="fill-slate-950 text-xs font-semibold">
                Rp {ringkas.format(data[puncak].omzet)}
              </text>
            )}
          </svg>
        </>
      )}
      <div aria-live="polite">
        {aktif && (
          <div className="pointer-events-none absolute top-0 z-10 w-44 rounded-lg bg-slate-950 px-3 py-2.5 text-xs text-white"
            style={{ left: Math.min(lebar - 176, Math.max(0, x(pilih) > lebar / 2 ? x(pilih) - 188 : x(pilih) + 12)) }}>
            <p className="text-slate-300">{namaBulan(aktif.bulan)}</p>
            <p className="mt-0.5 text-sm font-semibold tabular-nums">{formatRupiah(aktif.omzet)}</p>
            <p className="mt-0.5 tabular-nums text-slate-300">{aktif.pesanan} pesanan, {aktif.pcs.toLocaleString('id-ID')} pcs</p>
          </div>
        )}
      </div>
    </div>
  );
}
