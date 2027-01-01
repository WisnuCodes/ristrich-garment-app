import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import RupiahBergerak from '../atoms/RupiahBergerak';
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
  const bidang = useRef(null);
  const letak = useRef(null);
  let urut = 0;

  // Baju yang pindah tahap digeser dari tempat lamanya di rel, jadi perubahan langsung terlihat asalnya.
  useLayoutEffect(() => {
    const dasar = bidang.current.getBoundingClientRect();
    const tenang = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const baru = new Map();
    bidang.current.querySelectorAll('.papan-baju').forEach((el) => {
      const kotak = el.getBoundingClientRect();
      const kini = { x: kotak.left - dasar.left, y: kotak.top - dasar.top, tahap: el.dataset.tahap };
      const lama = letak.current?.get(el.dataset.id);
      baru.set(el.dataset.id, kini);
      if (!lama || lama.tahap === kini.tahap || tenang) return;
      const baju = el.querySelector('.papan-gantung');
      baju.style.animation = 'none';
      baju.animate([
        { transform: `translate(${lama.x - kini.x}px, ${lama.y - kini.y}px) rotate(0deg)` },
        { transform: 'translate(0, 0) rotate(-9deg)', offset: 0.6 },
        { transform: 'translate(0, 0) rotate(5deg)', offset: 0.78 },
        { transform: 'translate(0, 0) rotate(0deg)' },
      ], { duration: 1300, easing: 'cubic-bezier(0.45, 0, 0.2, 1)' });
    });
    letak.current = baru;
  }, [papan]);

  return (
    <ol ref={bidang} className="papan" aria-label="Pesanan per tahap produksi">
      {STASIUN.map((status) => {
        const isi = papan.filter((p) => p.status_pemesanan === status);
        return (
          <li key={status} className="papan-stasiun" data-isi={isi.length > 0 || undefined}>
            <div className="papan-rel">
              {!isi.length && <span aria-hidden="true" className="papan-kosong"><Busana gantungan viewBox="0 -14 400 410" /></span>}
              {isi.slice(0, MUAT).map((p, i) => {
                const tanda = label(p, hariIni);
                const rincian = [`${p.kategori_pakaian}, ${formatNumber(p.total_pcs)} pcs`, p.target_selesai && status !== 'Selesai' && `Target ${formatTanggal(p.target_selesai, { day: 'numeric', month: 'long' })}`].filter(Boolean);
                return (
                  <Link key={p.id} to={`/admin/pesanan?cari=${p.kode_resi}`} data-id={p.id} data-tahap={status} className="papan-baju" style={{ '--i': urut++, '--n': i }}>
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
                <strong className={`font-mono text-2xl font-semibold ${isi.length ? '' : 'text-slate-500'}`}><RupiahBergerak nilai={isi.length} format={formatNumber} /></strong>
                <span className="text-sm text-slate-600">{isi.length ? `${formatNumber(isi.reduce((n, p) => n + p.total_pcs, 0))} pcs` : 'pesanan'}</span>
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}
