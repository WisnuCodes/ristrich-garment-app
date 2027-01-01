import Bintang from '../atoms/Bintang';
import { formatTanggal } from '../../utils/formatters';

const TANGGAL = { day: 'numeric', month: 'long', year: 'numeric' };

export default function IsiUlasan({ ulasan, besar }) {
  return (
    <div className="text-sm">
      <Bintang nilai={ulasan.nilai} ukuran={besar ? 24 : undefined} />
      <p className={`whitespace-pre-line [overflow-wrap:anywhere] ${besar ? 'mt-3 font-display text-xl font-bold leading-snug tracking-tight text-slate-950 lg:text-3xl' : 'mt-1.5 leading-6 text-slate-800'}`}>{ulasan.isi}</p>
      <p className="mt-2 text-[13px] text-slate-600 [overflow-wrap:anywhere]">
        <strong className="font-semibold text-slate-900">{ulasan.nama_tampil}</strong>
        {ulasan.kategori_pakaian && `, ${ulasan.kategori_pakaian} ${ulasan.total_pcs} pcs`}, {formatTanggal(ulasan.created_at, TANGGAL)}
      </p>
      {ulasan.balasan && (
        <div className="mt-3 border-l-2 border-slate-300 pl-3">
          <p className="font-semibold text-slate-900">Balasan CV Ristrich Garment</p>
          <p className="mt-0.5 whitespace-pre-line leading-6 text-slate-700 [overflow-wrap:anywhere]">{ulasan.balasan}</p>
        </div>
      )}
    </div>
  );
}
