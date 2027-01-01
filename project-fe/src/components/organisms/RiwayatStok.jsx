import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Drawer from '@mui/material/Drawer';
import AdminButton from '../atoms/AdminButton';
import RupiahBergerak from '../atoms/RupiahBergerak';
import { IkonJarum, IkonTutup } from '../atoms/ikon';
import { useKabarBaru } from '../../hooks/useKabarBaru';
import { stockLabel } from '../../hooks/useStokBahan';
import api from '../../services/api';
import { formatNumber, formatTanggal } from '../../utils/formatters';

const GRAFIK = 20;
const tanda = (n) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${formatNumber(Math.abs(n))}`;

function Sebab({ r }) {
  if (r.jenis === 'ubah') return r.oleh ? `Diubah ${r.oleh}` : 'Diubah admin';
  const resi = <Link to={`/admin/pesanan?cari=${r.kode_resi}`} className="whitespace-nowrap font-mono text-sm font-semibold underline decoration-slate-400 underline-offset-4 hover:decoration-slate-950">{r.kode_resi}</Link>;
  return r.jenis === 'terima' ? <>Dipakai pesanan {resi}</> : <>Kembali dari pesanan batal {resi}</>;
}

/** Sisa stok setelah tiap perubahan, dari yang terlama. Garis putus adalah batas peringatannya. */
function GrafikSisa({ data, batas }) {
  const batang = data.slice(0, GRAFIK).reverse();
  const maks = Math.max(batas, ...batang.map((r) => r.sisa)) * 1.08 || 1;
  return (
    <figure className="riwayat-grafik">
      <div aria-hidden="true">
        {batas > 0 && <span className="riwayat-batas" style={{ bottom: `${(batas / maks) * 100}%` }} />}
        {batang.map((r, i) => <i key={r.id} data-kurang={r.sisa <= batas || undefined} style={{ '--i': i, height: `max(2px, ${(r.sisa / maks) * 100}%)` }} />)}
      </div>
      <figcaption>Sisa stok setelah {batang.length} perubahan terakhir.{batas > 0 && ` Garis putus: batas peringatan ${formatNumber(batas)} pcs.`}</figcaption>
    </figure>
  );
}

function IsiRiwayat({ item }) {
  const [hasil, setHasil] = useState(null);
  const [galat, setGalat] = useState(false);
  const [memuat, setMemuat] = useState(false);

  const ambil = useCallback((page) => api.get(`/admin/stok-bahan/${item.id}/riwayat`, { params: { page } }), [item.id]);
  const muat = useCallback(async () => {
    try {
      setHasil({ ...await ambil(1), page: 1 });
      setGalat(false);
    } catch {
      setGalat(true);
    }
  }, [ambil]);
  useEffect(() => { muat(); }, [muat]);
  useKabarBaru(muat);

  const lagi = async () => {
    setMemuat(true);
    try {
      const baru = await ambil(hasil.page + 1);
      // Perubahan yang masuk di sela dua permintaan menggeser halaman, jadi baris yang sama dibuang.
      setHasil((h) => ({ ...baru, page: h.page + 1, data: [...h.data, ...baru.data.filter((r) => !h.data.some((l) => l.id === r.id))] }));
      setGalat(false);
    } catch {
      setGalat(true);
    }
    setMemuat(false);
  };

  const hari = [];
  hasil?.data.forEach((r) => {
    const nama = formatTanggal(r.created_at);
    if (hari.at(-1)?.nama !== nama) hari.push({ nama, baris: [] });
    hari.at(-1).baris.push(r);
  });
  let urut = 0;

  return (
    <>
      <dl className="riwayat-angka">
        <div><dt>Sisa sekarang</dt><dd>{item.tersedia == null ? stockLabel(null) : <><RupiahBergerak nilai={item.tersedia} awal={0} format={formatNumber} /> pcs</>}</dd></div>
        {hasil?.meta.total > 0 && [['Masuk 30 hari', hasil.meta.masuk], ['Keluar 30 hari', hasil.meta.keluar]].map(([nama, nilai]) => (
          <div key={nama}><dt>{nama}</dt><dd>{formatNumber(nilai)} pcs</dd></div>
        ))}
      </dl>

      {!hasil && !galat && <div role="status" className="klaim-tunggu !p-0"><span className="sr-only">Memuat riwayat stok...</span><i /><i /><i /></div>}
      {hasil?.data.length === 0 && (
        <div>
          <span aria-hidden="true" className="riwayat-benang-kosong"><IkonJarum /></span>
          <p className="mt-4 text-lg font-semibold">Belum ada perubahan yang tercatat</p>
          <p className="mt-1 text-base text-slate-700">Setiap stok yang diubah, dipakai pesanan, atau kembali dari pesanan batal akan muncul di sini.</p>
        </div>
      )}
      {hasil?.data.length > 1 && <GrafikSisa data={hasil.data} batas={item.batas_menipis} />}

      {hari.map(({ nama, baris }) => (
        <section key={nama} aria-label={nama}>
          <h3 className="riwayat-hari">{nama}</h3>
          <ol className="riwayat-daftar">
            {baris.map((r) => (
              <li key={r.id} style={{ '--i': Math.min(urut++ % GRAFIK, 10) }} data-masuk={r.perubahan > 0 || undefined}>
                <p className="riwayat-jumlah">{r.perubahan ? tanda(r.perubahan) : 'Tetap'}</p>
                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-slate-950 [overflow-wrap:anywhere]"><Sebab r={r} /></p>
                  {r.catatan && <p className="text-[15px] text-slate-800 [overflow-wrap:anywhere]">{r.catatan}</p>}
                  {r.ukuran && <p className="riwayat-ukuran">{Object.entries(r.ukuran).map(([u, n]) => <span key={u}>{u} {tanda(n)}</span>)}</p>}
                  <p className="text-[13px] text-slate-600">{formatTanggal(r.created_at, { hour: '2-digit', minute: '2-digit' })}, sisa {formatNumber(r.sisa)} pcs</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}

      {galat && <p role="alert" className="flex flex-wrap items-center gap-3 text-sm text-rose-800">Riwayat gagal dimuat. Periksa koneksi. <AdminButton compact onClick={hasil ? lagi : muat}>Coba lagi</AdminButton></p>}
      {!galat && hasil?.page < hasil?.meta.last_page && <AdminButton loading={memuat} onClick={lagi}>Muat yang lebih lama</AdminButton>}
    </>
  );
}

/** Panel keluar masuk satu bahan. Tertutup selama `item` kosong. */
export default function RiwayatStok({ item, onClose }) {
  return (
    <Drawer anchor="right" open={Boolean(item)} onClose={onClose} PaperProps={{ role: 'dialog', 'aria-modal': true, 'aria-labelledby': 'riwayat-judul', className: 'admin-frame', sx: { width: 'min(30rem, 100vw)' } }}>
      {item && (
        <>
          <header className="riwayat-kepala">
            <div className="min-w-0">
              <p className="text-sm text-slate-600">Riwayat stok</p>
              <h2 id="riwayat-judul" className="text-xl font-bold leading-7 tracking-tight text-slate-950 [overflow-wrap:anywhere]">{item.nama}</h2>
            </div>
            <AdminButton variant="subtle" aria-label="Tutup riwayat stok" onClick={onClose}><IkonTutup /></AdminButton>
          </header>
          <div className="riwayat-isi"><IsiRiwayat key={item.id} item={item} /></div>
        </>
      )}
    </Drawer>
  );
}
