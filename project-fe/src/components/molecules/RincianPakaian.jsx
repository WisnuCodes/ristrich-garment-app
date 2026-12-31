import { DaftarRincian } from './BagianDetail';
import { daftarUkuran } from '../../utils/formatters';

function Warna({ nama, hex }) {
  return (
    <span className="inline-flex items-center gap-2">
      {hex && <span aria-hidden="true" className="h-4 w-4 shrink-0 rounded border border-slate-400" style={{ backgroundColor: hex }} />}
      {nama}
    </span>
  );
}

function warnaKain(order) {
  const { warna_utama: utama, warna_kombinasi: kombinasi } = order.detail_produksi || {};
  if (utama) {
    return [['Warna utama', <Warna key="u" nama={utama.name} hex={utama.hex} />], kombinasi && ['Warna kombinasi', <Warna key="k" nama={kombinasi.name} hex={kombinasi.hex} />]];
  }
  const [, nama, hex] = order.warna_kain?.match(/^(.*?)\s*\((#[0-9a-f]{6})\)$/i) || [];
  return [['Warna kain', nama ? <Warna nama={nama} hex={hex} /> : order.warna_kain]];
}

/** Spesifikasi pakaian yang sama untuk pelanggan dan admin. */
export default function RincianPakaian({ order }) {
  const { bordir, jumlah_emblem: emblem, sablon, tambahan } = order.detail_produksi || {};
  const ukuran = daftarUkuran(order.rincian_ukuran);

  return (
    <DaftarRincian
      baris={[
        ['Kategori', order.kategori_pakaian],
        ['Bahan kain', order.jenis_bahan],
        ...warnaKain(order),
        ['Ukuran', ukuran.length > 0 && (
          <ul className="flex flex-wrap gap-1.5">
            {ukuran.map(([nama, jumlah]) => (
              <li key={nama} className="rounded-md border border-slate-300 px-2 text-[13px]">
                <span className="font-normal text-slate-600">{nama}</span> {jumlah}
              </li>
            ))}
          </ul>
        )],
        ['Jumlah', `${order.total_pcs} pcs`],
        ['Bordir', bordir?.join(', ')],
        ['Emblem', emblem > 0 && `${emblem} per pcs`],
        ['Sablon', sablon && [sablon.jenis, sablon.posisi?.join(', ')].filter(Boolean).join(', ')],
        ['Tambahan', tambahan?.join(', ')],
        ['Catatan', order.catatan_pesanan && <span className="whitespace-pre-line font-normal text-slate-700">{order.catatan_pesanan}</span>],
      ]}
    />
  );
}
