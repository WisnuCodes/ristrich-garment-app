import { useState } from 'react';
import { POTONGAN_KUANTITAS } from '../../constants/orderOptions';

export const QTY_MIN = 24;
export const QTY_MAX = 1000;
/** Jarak antar angka dibuat sama, supaya batas potongan 50, 100, dan 200 pcs tidak berdempetan di ujung kiri. */
const ANGKA = [QTY_MIN, 50, 100, 200, 500, QTY_MAX];
const RUAS = ANGKA.length - 1;

const batasi = (n) => Math.min(QTY_MAX, Math.max(QTY_MIN, n));
const keJumlah = (posisi) => {
  const i = Math.min(RUAS - 1, Math.floor(posisi));
  return Math.round(ANGKA[i] + (posisi - i) * (ANGKA[i + 1] - ANGKA[i]));
};
const kePosisi = (jumlah) => {
  const i = Math.max(0, ANGKA.findIndex((a) => jumlah <= a) - 1);
  return i + (jumlah - ANGKA[i]) / (ANGKA[i + 1] - ANGKA[i]);
};
const TOMBOL = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 50, PageDown: -50 };

/** Pengatur jumlah berbentuk pita meteran jahit yang ditarik. */
export default function PitaJumlah({ jumlah, onChange }) {
  const [ketikan, setKetikan] = useState(null);
  const berlaku = POTONGAN_KUANTITAS.find((p) => jumlah >= p.minPcs);

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor="calc-qty" className="text-base font-bold text-slate-950">Jumlah pesanan</label>
        <span className="flex items-center gap-2 text-base text-slate-800">
          <input id="calc-qty" type="number" inputMode="numeric" min={QTY_MIN} max={QTY_MAX} value={ketikan ?? jumlah}
            onChange={(e) => {
              setKetikan(e.target.value);
              const n = parseInt(e.target.value, 10);
              if (!Number.isNaN(n)) onChange(batasi(n));
            }}
            onBlur={() => setKetikan(null)}
            className="h-12 w-28 rounded-lg bg-white px-3 text-right font-display text-xl font-bold tabular-nums text-slate-950 focus:outline focus:outline-2 focus:outline-blue-700" />
          pcs
        </span>
      </div>
      <div className="pita mt-4" style={{ '--t': kePosisi(jumlah) / RUAS }}>
        <span aria-hidden="true" className="pita-kain" />
        <input type="range" aria-label="Geser jumlah pesanan" aria-valuetext={`${jumlah} pcs`} min="0" max={RUAS} step="any" value={kePosisi(jumlah)}
          onChange={(e) => { setKetikan(null); onChange(keJumlah(Number(e.target.value))); }}
          onKeyDown={(e) => {
            if (!TOMBOL[e.key]) return;
            e.preventDefault();
            onChange(batasi(jumlah + TOMBOL[e.key]));
          }} />
      </div>
      <ol className="pita-angka" aria-label="Potongan harga menurut jumlah">
        {ANGKA.map((a, i) => {
          const potongan = POTONGAN_KUANTITAS.find((p) => p.minPcs === a);
          return (
            <li key={a} style={{ left: `${(i / RUAS) * 100}%` }} data-berlaku={(potongan && potongan === berlaku) || undefined}>
              <span className="block font-semibold tabular-nums text-slate-950">{a.toLocaleString('id-ID')}</span>
              {potongan && <span className="pita-hemat">-{Math.round((1 - potongan.faktor) * 100)}%</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
