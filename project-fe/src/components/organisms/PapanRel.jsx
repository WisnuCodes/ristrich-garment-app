import { Link } from 'react-router-dom';
import { jenisProduk } from '../atoms/ikon';
import Busana from '../molecules/Busana';
import { PENDING_ORDER, formatNumber, formatTanggal, getStatusTheme, selisihHari } from '../../utils/formatters';

const STASIUN = [PENDING_ORDER, 'Pesanan Diterima', 'Antrean Produksi', 'Sedang Dipotong & Dijahit', 'QC & Finishing', 'Selesai'];
const NAMA = { [PENDING_ORDER]: 'Perlu konfirmasi', Selesai: 'Siap diserahkan' };
const MUAT = 3;

/** Label di baju: sisa hari ke target, atau tindakan yang ditunggu. */
function label(p, hariIni) {
  if (p.status_pemesanan === PENDING_ORDER) return ['Baru', 'segera'];
  if (p.status_pemesanan === 'Selesai') return [p.metode_pengiriman === 'ambil' ? 'Ambil' : 'Kirim'];
  if (!p.target_selesai) return null;
  const sisa = selisihHari(hariIni, p.target_selesai);
  if (sisa < 0) return [`Lewat ${-sisa}`, 'telat'];
  return [sisa ? `${sisa} hari` : 'Hari ini', sisa <= 3 ? 'segera' : undefined];
}

/** Rel gantungan workshop. Tiap baju satu pesanan, tergantung di tahap pengerjaannya dengan warna kainnya sendiri. */
export default function PapanRel({ papan, hariIni }) {
  let urut = 0;
  return (
    <ol className="papan" aria-label="Pesanan per tahap produksi">
      {STASIUN.map((status) => {
        const isi = papan.filter((p) => p.status_pemesanan === status);
        return (
          <li key={status} className="papan-stasiun">
            <div className="papan-rel">
              {!isi.length && <span aria-hidden="true" className="papan-kosong"><Busana gantungan viewBox="0 -14 400 410" /></span>}
              {isi.slice(0, MUAT).map((p, i) => {
                const tanda = label(p, hariIni);
                const rincian = [`${p.kategori_pakaian}, ${formatNumber(p.total_pcs)} pcs`, p.target_selesai && status !== 'Selesai' && `Target ${formatTanggal(p.target_selesai, { day: 'numeric', month: 'long' })}`].filter(Boolean);
                return (
                  <Link key={p.id} to={`/admin/pesanan?cari=${p.kode_resi}`} className="papan-baju" style={{ '--i': urut++, '--n': i }}>
                    <span className="papan-gantung">
                      <Busana jenis={jenisProduk(p.kategori_pakaian)} warna={p.warna_kain} gantungan logo={false} viewBox="0 -14 400 410" />
                      {tanda && <span className="papan-label" data-nada={tanda[1]}>{tanda[0]}</span>}
                    </span>
                    <span className="papan-rincian">
                      <strong className="block font-mono">{p.kode_resi}</strong>
                      <span className="block truncate">{p.pelanggan || 'Pelanggan'}</span>
                      {rincian.map((r) => <span key={r} className="block text-slate-300">{r}</span>)}
                    </span>
                  </Link>
                );
              })}
            </div>
            <Link to={`/admin/pesanan?status=${encodeURIComponent(status)}`} className="papan-nama">
              <span className="block text-sm font-medium text-slate-700">{NAMA[status] || getStatusTheme(status).label}</span>
              <span className="mt-1 flex items-baseline gap-2">
                <strong className={`font-mono text-2xl font-semibold ${isi.length ? '' : 'text-slate-500'}`}>{isi.length}</strong>
                <span className="text-sm text-slate-600">{formatNumber(isi.reduce((n, p) => n + p.total_pcs, 0))} pcs</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
