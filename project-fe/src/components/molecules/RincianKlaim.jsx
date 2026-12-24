import Check from '@mui/icons-material/Check';
import Badge from '../atoms/Badge';
import FotoPribadi from './FotoPribadi';
import VideoPribadi from './VideoPribadi';
import { formatTanggal } from '../../utils/formatters';

const WARNA = { 'Menunggu diperiksa': 'warning', Disetujui: 'primary', Selesai: 'success', Ditolak: 'danger' };

export const StatusKlaim = ({ status }) => <Badge variant={WARNA[status]} ikon={status === 'Disetujui' ? Check : undefined} className="shrink-0">{status}</Badge>;

export default function RincianKlaim({ klaim, labelTanggapan = 'Tanggapan admin' }) {
  return (
    <div className="space-y-3 text-sm">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-slate-900">{klaim.masalah}, {klaim.jumlah_pcs} pcs</p>
          <p className="text-[13px] text-slate-600">Diajukan {formatTanggal(klaim.created_at)}</p>
        </div>
        <StatusKlaim status={klaim.status} />
      </div>
      <p className="whitespace-pre-line leading-6 text-slate-700 [overflow-wrap:anywhere]">{klaim.keterangan}</p>
      <ul className="flex flex-wrap gap-2">
        {klaim.bukti.map((jenis, i) => {
          const url = `/garansi/${klaim.id}/foto/${i}`;
          return <li key={i}>{jenis === 'video' ? <VideoPribadi url={url} className="h-20 w-24" /> : <FotoPribadi url={url} alt={`foto bukti ${i + 1}`} className="h-20 w-20" />}</li>;
        })}
      </ul>
      {klaim.tanggapan && (
        <div className="rounded-lg bg-slate-100 p-3">
          <p className="font-semibold text-slate-900">{labelTanggapan}</p>
          <p className="mt-1 whitespace-pre-line leading-6 text-slate-700 [overflow-wrap:anywhere]">{klaim.tanggapan}</p>
        </div>
      )}
    </div>
  );
}
