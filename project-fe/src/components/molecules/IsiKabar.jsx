import { IkonBatal, IkonBerhasil, IkonChat, IkonKain, IkonNota, IkonPaket, IkonPerisai, IkonTruk, IkonUlasan } from '../atoms/ikon';
import { useAuthStore } from '../../stores/authStore';
import { waktuLalu } from '../../utils/formatters';

const JENIS = [
  [/garansi/i, IkonPerisai],
  [/ulasan/i, IkonUlasan],
  [/^stok/i, IkonKain],
  [/dibatalkan/i, IkonBatal],
  [/dikirim/i, IkonTruk],
  [/disetujui/i, IkonBerhasil],
  [/selesai/i, IkonPaket],
];
const RESI = /\s*\(?(RG-\d{4}-\d+)\)?/;

/** Kotak ikon seperti label kain. Jahitannya lepas setelah kabarnya dibaca. */
export function LabelIkon({ ikon: Ikon, dibaca, className = '' }) {
  return <span aria-hidden="true" data-dibaca={dibaca || undefined} className={`kabar-label ${className}`}><Ikon /></span>;
}

/** Ikon, judul, isi, nomor resi, dan waktu satu kabar. Dipakai di lonceng dan di kartu yang baru masuk. */
export default function IsiKabar({ kabar, ringkas = false }) {
  const admin = useAuthStore((s) => s.user?.role === 'admin');
  const { judul, isi, dibaca, waktu } = kabar.chat
    ? { judul: `${kabar.chat} pesan chat belum dibaca`, isi: admin ? 'Buka chat pelanggan untuk membalas.' : 'Admin membalas chat Anda.' }
    : kabar;
  const resi = RESI.exec(judul)?.[1];
  const Ikon = kabar.chat ? IkonChat : JENIS.find(([pola]) => pola.test(judul))?.[1] || IkonNota;

  return (
    <>
      <LabelIkon ikon={Ikon} dibaca={dibaca} />
      <span className="min-w-0 flex-1">
        <span className={`block text-[15px] leading-snug text-slate-950 [overflow-wrap:anywhere] ${dibaca ? 'font-medium' : 'font-bold'}`}>
          {!dibaca && <span className="sr-only">Belum dibaca: </span>}{judul.replace(RESI, '')}
        </span>
        <span className={`mt-0.5 text-sm leading-5 text-slate-600 [overflow-wrap:anywhere] ${ringkas ? 'line-clamp-2' : 'block'}`}>{isi}</span>
        {(resi || waktu) && (
          <span className="mt-1.5 flex flex-wrap justify-between gap-x-3 text-[13px] leading-5 tabular-nums text-slate-600">
            {resi && <span className="font-semibold text-slate-900">{resi}</span>}
            {waktu && <time dateTime={waktu}>{waktuLalu(waktu)}</time>}
          </span>
        )}
      </span>
    </>
  );
}
