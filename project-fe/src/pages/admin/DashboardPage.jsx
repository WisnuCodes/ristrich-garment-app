import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminButton from '../../components/atoms/AdminButton';
import RupiahBergerak from '../../components/atoms/RupiahBergerak';
import Spinner from '../../components/atoms/Spinner';
import { IkonPanahKanan } from '../../components/atoms/ikon';
import StatusBadge from '../../components/molecules/StatusBadge';
import PapanRel from '../../components/organisms/PapanRel';
import AdminLayout from '../../components/templates/AdminLayout';
import { pesananService } from '../../services/pesananService';
import { useKabarStore } from '../../stores/kabarStore';
import { PENDING_ORDER, formatNumber, formatTanggal, selisihHari, waktuLalu } from '../../utils/formatters';

const TUGAS_TAMPIL = 5;
const cari = (p) => `/admin/pesanan?cari=${p.kode_resi}`;

/** Yang menunggu tindakan admin, dari yang paling mendesak. */
function susunTugas({ papan, hari_ini, garansi_menunggu }, chat) {
  const pesanan = (p, soal, aksi, nada) => ({ id: p.id, judul: `${p.pelanggan || 'Pelanggan'}, ${p.total_pcs} pcs ${p.kategori_pakaian}`, soal, aksi, nada, kode: p.kode_resi, ke: cari(p) });
  return [
    ...papan.filter((p) => p.terlambat).map((p) => pesanan(p, `Lewat target ${selisihHari(p.target_selesai, hari_ini)} hari`, 'Perbarui', 'text-rose-800')),
    ...papan.filter((p) => p.status_pemesanan === PENDING_ORDER).map((p) => pesanan(p, `Menunggu konfirmasi, masuk ${waktuLalu(p.created_at).toLowerCase()}`, 'Periksa', 'text-amber-800')),
    chat > 0 && { id: 'chat', judul: `${chat} pesan pelanggan belum dibaca`, soal: 'Chat pelanggan', aksi: 'Balas', ke: '/admin/chat' },
    garansi_menunggu > 0 && { id: 'garansi', judul: `${garansi_menunggu} klaim garansi belum diperiksa`, soal: 'Garansi', aksi: 'Periksa', ke: '/admin/garansi' },
    ...papan.filter((p) => p.status_pemesanan === 'Selesai').map((p) => (p.metode_pengiriman === 'ambil'
      ? pesanan(p, 'Selesai, menunggu diambil pelanggan', 'Catat pengambilan')
      : pesanan(p, 'Selesai, belum dikirim', 'Catat pengiriman'))),
  ].filter(Boolean);
}

/** Satu kalimat tentang keadaan workshop hari ini. */
function temuan(papan) {
  const berjalan = papan.filter((p) => ![PENDING_ORDER, 'Selesai'].includes(p.status_pemesanan));
  const telat = papan.filter((p) => p.terlambat).length;
  const baru = papan.filter((p) => p.status_pemesanan === PENDING_ORDER).length;
  const mendesak = [telat && `${telat} pesanan lewat target`, baru && `${baru} pesanan menunggu konfirmasi`].filter(Boolean).join(' dan ');
  const kerja = berjalan.length
    ? `${formatNumber(berjalan.reduce((n, p) => n + p.total_pcs, 0))} pcs dari ${berjalan.length} pesanan sedang dikerjakan.`
    : 'Belum ada pesanan yang sedang dikerjakan.';
  return `${mendesak ? `${mendesak}. ` : ''}${kerja}`;
}

function Panel({ judul, ke, tautan, children, className = '', urut }) {
  return (
    <section className={`admin-panel ${className}`} style={{ '--i': urut }}>
      <div className="panel-kepala">
        <h2 className="text-base font-semibold">{judul}</h2>
        {ke && <AdminButton as={Link} to={ke} variant="link" compact>{tautan} <IkonPanahKanan /></AdminButton>}
      </div>
      {children}
    </section>
  );
}

function Tugas({ daftar }) {
  if (!daftar.length) return <p className="py-6 text-sm text-slate-600">Semua pesanan, chat, dan klaim sudah ditangani.</p>;
  return (
    <>
      <ul className="divide-y divide-slate-200">
        {daftar.slice(0, TUGAS_TAMPIL).map((t, i) => (
          <li key={t.id} className="tugas" style={{ '--i': i }}>
            <span className="min-w-0 flex-1">
              <strong className="block text-sm font-semibold [overflow-wrap:anywhere]">{t.judul}</strong>
              <span className="block text-sm text-slate-600">
                <span className={t.nada && `font-medium ${t.nada}`}>{t.soal}</span>
                {t.kode && <span className="ml-2 font-mono text-xs">{t.kode}</span>}
              </span>
            </span>
            <AdminButton as={Link} to={t.ke} compact>{t.aksi}{t.kode && <span className="sr-only"> {t.kode}</span>}</AdminButton>
          </li>
        ))}
      </ul>
      {daftar.length > TUGAS_TAMPIL && <p className="border-t border-slate-200 pt-3 text-sm text-slate-600">{daftar.length - TUGAS_TAMPIL} tugas lain menyusul setelah ini selesai.</p>}
    </>
  );
}

function BebanMinggu({ papan, hariIni }) {
  const berjalan = papan.filter((p) => p.target_selesai && p.status_pemesanan !== 'Selesai');
  const hari = Array.from({ length: 7 }, (_, i) => {
    const tanggal = new Date(Date.parse(hariIni) + i * 86400000).toISOString().slice(0, 10);
    const isi = berjalan.filter((p) => p.target_selesai === tanggal);
    return { tanggal, isi, pcs: isi.reduce((n, p) => n + p.total_pcs, 0) };
  });
  const puncak = Math.max(1, ...hari.map((h) => h.pcs));
  const total = hari.reduce((n, h) => n + h.pcs, 0);
  const berikut = berjalan.find((p) => p.target_selesai > hari[6].tanggal);

  return (
    <>
      <p className="text-sm text-slate-600">
        {total ? `${formatNumber(total)} pcs harus selesai sampai ${formatTanggal(hari[6].tanggal, { weekday: 'long', day: 'numeric', month: 'long' })}.`
          : `Tidak ada target dalam 7 hari ini.${berikut ? ` Berikutnya ${berikut.kode_resi}, ${formatTanggal(berikut.target_selesai, { day: 'numeric', month: 'long' })}.` : ''}`}
      </p>
      <ol className="beban" data-kosong={!total || undefined}>
        {hari.map((h, i) => (
          <li key={h.tanggal} title={h.isi.map((p) => `${p.kode_resi}, ${p.total_pcs} pcs`).join('\n') || undefined} style={{ '--i': i, '--tinggi': h.pcs / puncak }}>
            <span className="beban-bidang">
              {h.pcs > 0 && <><span className="font-mono text-xs font-semibold">{formatNumber(h.pcs)}<span className="sr-only"> pcs</span></span><i /></>}
            </span>
            <time dateTime={h.tanggal} className={`beban-hari ${i ? 'text-slate-600' : 'font-semibold text-slate-950'}`}>
              {i ? formatTanggal(h.tanggal, { weekday: 'short' }) : 'Kini'}
              <span className="block font-mono">{Number(h.tanggal.slice(8))}</span>
            </time>
            {!h.pcs && <span className="sr-only">Tidak ada target</span>}
          </li>
        ))}
      </ol>
    </>
  );
}

function StokMenipis({ daftar }) {
  if (!daftar.length) return <p className="py-6 text-sm text-slate-600">Semua bahan masih di atas batas peringatannya.</p>;
  return (
    <ul className="divide-y divide-slate-200">
      {daftar.slice(0, 5).map(({ id, nama, tersedia, batas_menipis }, i) => (
        <li key={id} className="py-3 text-sm" style={{ '--i': i }}>
          <span className="flex justify-between gap-3">
            <span className="min-w-0 [overflow-wrap:anywhere]">{nama}</span>
            <strong className={`shrink-0 font-semibold ${tersedia > 0 ? '' : 'text-rose-800'}`}>{tersedia > 0 ? `${formatNumber(tersedia)} pcs` : 'Habis'}</strong>
          </span>
          <span aria-hidden="true" className="sisa-stok"><i style={{ '--isi': batas_menipis > 0 ? Math.max(0, tersedia) / batas_menipis : 0 }} /></span>
          <span className="text-xs text-slate-600">Batas peringatan {formatNumber(batas_menipis)} pcs</span>
        </li>
      ))}
    </ul>
  );
}

function PesananTerbaru({ orders }) {
  if (!orders.length) return <p className="py-6 text-sm text-slate-600">Belum ada pesanan masuk.</p>;
  return (
    <table className="block w-full text-left text-sm md:table">
      <thead className="sr-only text-xs text-slate-600 md:not-sr-only md:table-header-group">
        <tr className="border-b border-slate-200 [&>th]:py-2 [&>th]:pr-4 [&>th]:font-medium">
          <th>Pesanan</th><th>Pelanggan</th><th>Pakaian dan bahan</th><th className="md:text-right">Jumlah</th><th>Status</th>
        </tr>
      </thead>
      <tbody className="block divide-y divide-slate-200 md:table-row-group">
        {orders.map((order) => (
          <tr key={order.id} className="baris-pesanan">
            <td>
              <Link to={cari(order)} className="font-mono text-xs font-semibold underline-offset-4 hover:underline">{order.kode_resi}</Link>
              <span className="mt-0.5 block text-xs text-slate-600">{formatTanggal(order.created_at, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </td>
            <td className="font-medium">{order.pelanggan?.name || 'Pelanggan'}</td>
            <td>{order.kategori_pakaian}<span className="block text-xs text-slate-600">{order.jenis_bahan}</span></td>
            <td className="whitespace-nowrap md:text-right">{formatNumber(order.total_pcs)} pcs</td>
            <td><StatusBadge status={order.status_pemesanan} /></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const chat = useKabarStore((s) => s.chatBelumDibaca);

  const muat = useCallback(async () => {
    setError(null);
    try {
      setData((await pesananService.getDashboardStats()).data);
    } catch (err) {
      setError(err.response?.data?.message || 'Ringkasan produksi gagal dimuat.');
    }
  }, []);

  useEffect(() => {
    muat();
    // Kabar baru, misalnya pesanan masuk, langsung terlihat di papan. Muatan kabar yang pertama tidak dihitung.
    return useKabarStore.subscribe((kini, lama) => {
      if (lama.notifikasi && kini.notifikasi && kini.notifikasi[0]?.id !== lama.notifikasi[0]?.id) muat();
    });
  }, [muat]);

  const tugas = data ? susunTugas(data, chat) : [];

  return (
    <AdminLayout title="Dashboard">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-bold tracking-tight">Produksi hari ini</h1>
          <p className="mt-1 min-h-6 text-base text-slate-700">{data && temuan(data.papan)}</p>
        </div>
        <AdminButton as={Link} to="/admin/pesanan" variant="primary">Kelola pesanan <IkonPanahKanan /></AdminButton>
      </header>

      {error && <p role="alert" className="mb-6 flex flex-wrap items-center gap-3 text-sm text-rose-800">{error} <AdminButton compact onClick={muat}>Coba lagi</AdminButton></p>}
      {!data && !error && <div className="flex justify-center py-20"><Spinner label="Memuat ringkasan produksi..." /></div>}

      {data && (
        <div className="space-y-6">
          <PapanRel papan={data.papan} hariIni={data.hari_ini} />

          <div className="grid gap-6 xl:grid-cols-12">
            <Panel judul="Perlu ditangani" urut={1} className="xl:col-span-7"><Tugas daftar={tugas} /></Panel>
            <Panel judul="Target 7 hari ke depan" ke="/admin/kalender" tautan="Kalender" urut={2} className="xl:col-span-5"><BebanMinggu papan={data.papan} hariIni={data.hari_ini} /></Panel>
          </div>

          <dl className="angka-usaha">
            {[
              ['Total pesanan', data.total_pesanan],
              ['Pesanan selesai', data.pesanan_selesai],
              ['Produksi (pcs)', data.total_pcs_produksi],
              ['Pelanggan', data.total_pelanggan],
            ].map(([nama, nilai]) => (
              <div key={nama}>
                <dt className="text-sm text-slate-600">{nama}</dt>
                <dd className="mt-1 font-mono text-2xl font-semibold"><RupiahBergerak nilai={nilai} awal={0} format={formatNumber} /></dd>
              </div>
            ))}
          </dl>

          <div className="grid gap-6 xl:grid-cols-12">
            <Panel judul="Pesanan terbaru" ke="/admin/pesanan" tautan="Lihat semua" urut={3} className="xl:col-span-8"><PesananTerbaru orders={data.pesanan_terbaru} /></Panel>
            <Panel judul={data.stok_menipis.length > 5 ? `Stok menipis (${data.stok_menipis.length} bahan)` : 'Stok menipis'} ke="/admin/stok?menipis=1" tautan="Atur stok" urut={4} className="xl:col-span-4"><StokMenipis daftar={data.stok_menipis} /></Panel>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
