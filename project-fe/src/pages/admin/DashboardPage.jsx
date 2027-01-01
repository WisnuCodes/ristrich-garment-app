import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminButton from '../../components/atoms/AdminButton';
import RupiahBergerak from '../../components/atoms/RupiahBergerak';
import { IkonChat, IkonPerisai, IkonPanahKanan, jenisProduk } from '../../components/atoms/ikon';
import { gayaKain } from '../../components/molecules/AdeganLacak';
import Busana from '../../components/molecules/Busana';
import RakLipatan, { isiLipatan } from '../../components/molecules/RakLipatan';
import StatusBadge from '../../components/molecules/StatusBadge';
import PapanRel from '../../components/organisms/PapanRel';
import AdminLayout from '../../components/templates/AdminLayout';
import { SIZE_CHART } from '../../constants/orderOptions';
import { useKabarBaru } from '../../hooks/useKabarBaru';
import { keteranganStok } from '../../hooks/useStokBahan';
import { pesananService } from '../../services/pesananService';
import { useKabarStore } from '../../stores/kabarStore';
import { PENDING_ORDER, formatNumber, formatTanggal, selisihHari, waktuLalu } from '../../utils/formatters';

const TUGAS_TAMPIL = 5;
const STOK_TAMPIL = 3;
const UKURAN = SIZE_CHART.map((baris) => baris.size);
const cari = (p) => `/admin/pesanan?cari=${p.kode_resi}`;

/** Yang menunggu tindakan admin, dari yang paling mendesak. */
function susunTugas({ papan, hari_ini, garansi_menunggu }, chat) {
  const pesanan = (p, soal, aksi, nada) => ({ id: p.id, p, judul: `${p.pelanggan || 'Pelanggan'}, ${p.total_pcs} pcs ${p.kategori_pakaian}`, soal, aksi, nada, kode: p.kode_resi, ke: cari(p) });
  return [
    ...papan.filter((p) => p.terlambat).map((p) => pesanan(p, `Lewat target ${selisihHari(p.target_selesai, hari_ini)} hari`, 'Perbarui', 'text-rose-800')),
    ...papan.filter((p) => p.status_pemesanan === PENDING_ORDER).map((p) => pesanan(p, `Menunggu konfirmasi, masuk ${waktuLalu(p.created_at).toLowerCase()}`, 'Periksa', 'text-amber-800')),
    chat > 0 && { id: 'chat', Ikon: IkonChat, judul: `${chat} pesan pelanggan belum dibaca`, soal: 'Chat pelanggan', aksi: 'Balas', ke: '/admin/chat' },
    garansi_menunggu > 0 && { id: 'garansi', Ikon: IkonPerisai, judul: `${garansi_menunggu} klaim garansi belum diperiksa`, soal: 'Garansi', aksi: 'Periksa', ke: '/admin/garansi' },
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

function Baju({ p }) {
  const jenis = jenisProduk(p.kategori_pakaian);
  return (
    <span aria-hidden="true" className="pesanan-baju dasbor-baju" style={gayaKain(p.warna_kain)}>
      <Busana jenis={jenis} warna={p.warna_kain} gantungan={!jenis} logo={false} viewBox="30 20 340 380" />
    </span>
  );
}

/** Keadaan sambungan langsung dan jam data terakhir diambil. */
function Langsung({ waktu }) {
  const tersambung = useKabarStore((s) => s.tersambung);
  return (
    <p className="text-sm text-slate-600">
      {tersambung ? 'Diperbarui otomatis' : 'Sambungan langsung terputus, diperbarui tiap 15 detik'}, terakhir <time className="font-mono text-[13px] text-slate-800">{waktu.toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta' })}</time>
    </p>
  );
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
            {t.p ? <Baju p={t.p} /> : <span aria-hidden="true" className="dasbor-ikon"><t.Ikon /></span>}
            <span className="min-w-0 flex-1">
              <strong className="block text-sm font-semibold [overflow-wrap:anywhere]">{t.judul}</strong>
              <span className="block text-sm text-slate-600">
                <span className={t.nada && `font-medium ${t.nada}`}>{t.soal}</span>
                {t.kode && <span className="ml-2 whitespace-nowrap font-mono text-xs">{t.kode}</span>}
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
  const berikut = total ? [] : berjalan.filter((p) => p.target_selesai > hari[6].tanggal).slice(0, 2);

  return (
    <>
      <p className="text-sm text-slate-600">
        {total ? `${formatNumber(total)} pcs harus selesai sampai ${formatTanggal(hari[6].tanggal, { weekday: 'long', day: 'numeric', month: 'long' })}.`
          : `Tidak ada target dalam 7 hari ini.${berikut.length ? ' Target berikutnya:' : ''}`}
      </p>
      {berikut.length > 0 && (
        <ul className="divide-y divide-slate-200">
          {berikut.map((p) => (
            <li key={p.id} className="tugas">
              <Baju p={p} />
              <span className="min-w-0 flex-1 text-sm">
                <Link to={cari(p)} className="block font-semibold underline-offset-4 [overflow-wrap:anywhere] hover:underline">{p.pelanggan || 'Pelanggan'}, {formatNumber(p.total_pcs)} pcs</Link>
                <span className="text-slate-600">{formatTanggal(p.target_selesai, { weekday: 'long', day: 'numeric', month: 'long' })}, {selisihHari(hariIni, p.target_selesai)} hari lagi</span>
              </span>
            </li>
          ))}
        </ul>
      )}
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

/** Bahan yang habis atau tinggal sedikit, termasuk yang totalnya masih banyak tetapi salah satu ukurannya kosong. */
function StokPerluDiisi({ daftar }) {
  if (!daftar.length) return <p className="py-6 text-sm text-slate-600">Semua bahan dan ukurannya masih di atas batas peringatan.</p>;
  const satuan = isiLipatan(daftar);
  return (
    <>
      <ul className="divide-y divide-slate-200">
        {daftar.slice(0, STOK_TAMPIL).map((item, i) => (
          <li key={item.id} className="dasbor-stok" style={{ '--i': i }}>
            <span className="min-w-0">
              <strong className="block text-sm font-semibold [overflow-wrap:anywhere]">{item.nama}</strong>
              <span className={`block text-sm font-medium ${item.tersedia === 0 || item.ukuran_kurang.some((u) => item.ukuran[u] === 0) ? 'text-rose-800' : 'text-amber-800'}`}>{keteranganStok(item)}</span>
            </span>
            <AdminButton as={Link} to={`/admin/stok?cari=${encodeURIComponent(item.nama)}`} compact>Isi<span className="sr-only"> stok {item.nama}</span></AdminButton>
            {item.ukuran ? (
              <dl className="dasbor-rak">
                {UKURAN.map((u) => (
                  <div key={u} className="stok-sel" data-nol={item.ukuran[u] === 0 || undefined} data-kurang={(item.ukuran[u] > 0 && item.ukuran_kurang.includes(u)) || undefined}>
                    <RakLipatan nilai={item.ukuran[u]} satuan={satuan} />
                    <dt className="stok-label">{u}</dt>
                    <dd className="stok-angka"><RupiahBergerak nilai={item.ukuran[u]} format={formatNumber} /></dd>
                  </div>
                ))}
              </dl>
            ) : <p className="col-span-full text-sm text-slate-600">{formatNumber(item.tersedia)} pcs, belum dirinci per ukuran.</p>}
          </li>
        ))}
      </ul>
      {daftar.length > STOK_TAMPIL && <p className="border-t border-slate-200 pt-3 text-sm text-slate-600">{daftar.length - STOK_TAMPIL} bahan lain juga perlu diisi.</p>}
    </>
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

  const permintaan = useRef(0);

  const muat = useCallback(async () => {
    const id = ++permintaan.current;
    setError(null);
    try {
      const { data: isi } = await pesananService.getDashboardStats();
      // Jawaban yang datang terlambat tidak boleh menimpa data yang lebih baru.
      if (permintaan.current === id) setData({ ...isi, diambil: new Date() });
    } catch (err) {
      if (permintaan.current === id) setError(err.response?.data?.message || 'Ringkasan produksi gagal dimuat.');
    }
  }, []);

  useEffect(() => { muat(); }, [muat]);
  useKabarBaru(muat);

  const tugas = data ? susunTugas(data, chat) : [];

  return (
    <AdminLayout title="Dashboard">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-bold tracking-tight">Produksi hari ini</h1>
          <p className="mt-1 min-h-6 text-base text-slate-700">{data && temuan(data.papan)}</p>
          {data && <Langsung waktu={data.diambil} />}
        </div>
        <AdminButton as={Link} to="/admin/pesanan" variant="primary">Kelola pesanan <IkonPanahKanan /></AdminButton>
      </header>

      {error && <p role="alert" className="mb-6 flex flex-wrap items-center gap-3 text-sm text-rose-800">{error} <AdminButton compact onClick={muat}>Coba lagi</AdminButton></p>}
      {!data && !error && <div role="status" className="dasbor-tunggu"><span className="sr-only">Memuat ringkasan produksi...</span><i /><i /><i /></div>}

      {data && (
        <div className="space-y-6">
          <PapanRel papan={data.papan} hariIni={data.hari_ini} />

          <div className="grid gap-6 xl:grid-cols-12">
            <Panel judul="Perlu ditangani" urut={1} className="xl:col-span-6"><Tugas daftar={tugas} /></Panel>
            <Panel judul={data.stok_menipis.length ? `Stok perlu diisi, ${data.stok_menipis.length} bahan` : 'Stok bahan'} ke={data.stok_menipis.length ? '/admin/stok?menipis=1' : '/admin/stok'} tautan="Lihat stok" urut={2} className="xl:col-span-6"><StokPerluDiisi daftar={data.stok_menipis} /></Panel>
          </div>

          <div className="grid gap-6 xl:grid-cols-12">
            <Panel judul="Pesanan terbaru" ke="/admin/pesanan" tautan="Lihat semua" urut={3} className="xl:col-span-8"><PesananTerbaru orders={data.pesanan_terbaru} /></Panel>
            <Panel judul="Target 7 hari ke depan" ke="/admin/kalender" tautan="Kalender" urut={4} className="xl:col-span-4"><BebanMinggu papan={data.papan} hariIni={data.hari_ini} /></Panel>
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
        </div>
      )}
    </AdminLayout>
  );
}
