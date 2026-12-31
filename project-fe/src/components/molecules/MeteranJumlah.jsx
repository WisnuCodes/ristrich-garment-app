import { POTONGAN_KUANTITAS } from '../../constants/orderOptions';

/** Pita meteran yang tertarik sebanyak `jumlah`, melewati minimal order lalu batas potongan harga. */
export default function MeteranJumlah({ jumlah, minimal, potongan }) {
  const batas = potongan ? POTONGAN_KUANTITAS.filter((p) => p.minPcs > minimal).sort((a, b) => a.minPcs - b.minPcs) : [];
  const angka = [0, minimal, ...batas.map((p) => p.minPcs)];
  const ruas = angka.length - 1;
  const i = angka.findLastIndex((a) => jumlah >= a);
  const isi = i === ruas ? 1 : (i + (jumlah - angka[i]) / (angka[i + 1] - angka[i])) / ruas;
  const persen = (p) => Math.round((1 - p.faktor) * 100);
  const berikut = batas.find((p) => p.minPcs > jumlah);
  const berlaku = batas.findLast((p) => p.minPcs <= jumlah);

  let kabar = `Jumlah sudah memenuhi minimal ${minimal} pcs.`;
  if (jumlah < minimal) kabar = jumlah ? `Tambah ${minimal - jumlah} pcs lagi untuk memenuhi minimal ${minimal} pcs.` : `Minimal ${minimal} pcs per desain, ukurannya boleh campur.`;
  else if (berikut) kabar = `Tambah ${berikut.minPcs - jumlah} pcs lagi, harga dasar dan bahan turun ${persen(berikut)}%.`;
  else if (berlaku) kabar = `Potongan ${persen(berlaku)}% sudah berlaku untuk harga dasar dan bahan.`;

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <p className="font-display text-xl font-bold tabular-nums text-slate-950">{jumlah.toLocaleString('id-ID')} pcs</p>
        <p aria-live="polite" className="text-[15px] text-slate-800">{kabar}</p>
      </div>
      <div aria-hidden="true">
        <div className="pita pita-jumlah mt-2" style={{ '--t': isi }}><span className="pita-kain" /></div>
        <ol className="pita-angka pita-jumlah-angka">
          {angka.slice(1).map((a, n) => {
            const p = batas.find((x) => x.minPcs === a);
            return (
              <li key={a} style={{ left: `${((n + 1) / ruas) * 100}%` }} data-berlaku={jumlah >= a || undefined}>
                <span className="block font-semibold tabular-nums text-slate-950">{a}</span>
                <span className="pita-hemat">{p ? `-${persen(p)}%` : 'minimal'}</span>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
