import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import AdminLayout from '../../components/templates/AdminLayout';
import AdminButton from '../../components/atoms/AdminButton';
import RincianKlaim, { StatusKlaim } from '../../components/molecules/RincianKlaim';
import { purnaJualService } from '../../services/purnaJualService';
import { bacaGalat, formatTanggal } from '../../utils/formatters';

const STATUS = ['', 'Menunggu diperiksa', 'Disetujui', 'Selesai', 'Ditolak'];
const AKSI = {
  Disetujui: { tombol: 'Setujui klaim', varian: 'primary', petunjuk: 'Contoh: kirim 3 kemeja itu ke workshop, perbaikan sekitar 5 hari kerja.' },
  Ditolak: { tombol: 'Tolak klaim', varian: 'danger', petunjuk: 'Tulis alasan penolakan dengan jelas.' },
  Selesai: { tombol: 'Tandai selesai', varian: 'primary', petunjuk: 'Boleh dikosongkan. Contoh: 3 kemeja pengganti sudah dikirim lewat JNE.' },
};

function DialogKlaim({ id, onClose, onSaved }) {
  const [klaim, setKlaim] = useState(null);
  const [tanggapan, setTanggapan] = useState('');
  const [proses, setProses] = useState(null);
  const [galat, setGalat] = useState(null);

  useEffect(() => {
    let aktif = true;
    purnaJualService.rincianGaransi(id)
      .then(({ data }) => aktif && setKlaim(data))
      .catch((err) => aktif && setGalat(bacaGalat(err).umum));
    return () => { aktif = false; };
  }, [id]);

  const simpan = async (status) => {
    setProses(status);
    setGalat(null);
    try {
      await purnaJualService.prosesGaransi(id, { status, tanggapan: tanggapan.trim() || null });
      onSaved();
    } catch (err) {
      setGalat(Object.values(bacaGalat(err))[0]);
      setProses(null);
    }
  };

  const lanjutan = klaim?.lanjutan || [];

  return (
    <Dialog className="admin-dialog" open onClose={() => !proses && onClose()} aria-labelledby="klaim-admin-judul" PaperProps={{ sx: { borderRadius: '16px', maxWidth: '560px', width: '100%' } }}>
      <DialogTitle id="klaim-admin-judul" sx={{ fontWeight: 800, fontSize: '1.125rem' }}>
        Klaim garansi
        {klaim && (
          <span className="mt-0.5 block text-sm font-normal text-slate-600">
            {klaim.pesanan.kode_resi}, {klaim.pesanan.pelanggan}, {klaim.pesanan.kategori_pakaian} {klaim.pesanan.total_pcs} pcs
          </span>
        )}
      </DialogTitle>
      <DialogContent>
        {!klaim && !galat && <p className="text-sm text-slate-600">Memuat klaim...</p>}
        {klaim && <RincianKlaim klaim={klaim} labelTanggapan="Tanggapan ke pelanggan" />}
        {lanjutan.length > 0 && (
          <label className="mt-5 block text-sm font-semibold text-slate-800">
            {lanjutan.includes('Selesai') ? 'Catatan penutup' : 'Penjelasan untuk pelanggan'}
            <textarea
              rows={3}
              maxLength={1000}
              value={tanggapan}
              onChange={(e) => { setTanggapan(e.target.value); setGalat(null); }}
              placeholder={AKSI[lanjutan[0]].petunjuk}
              className="mt-1.5 w-full rounded-lg border border-slate-500 px-3 py-2 text-sm font-normal text-slate-900 placeholder:text-slate-500"
            />
          </label>
        )}
        {galat && <p role="alert" className="mt-3 text-sm font-semibold text-rose-800">{galat}</p>}
      </DialogContent>
      <DialogActions>
        {klaim && <AdminButton as={Link} to={`/admin/chat?pelanggan=${klaim.pesanan.pelanggan_id}`}>Chat pelanggan</AdminButton>}
        <AdminButton onClick={onClose} disabled={Boolean(proses)}>Tutup</AdminButton>
        {[...lanjutan].reverse().map((s) => (
          <AdminButton key={s} variant={AKSI[s].varian} loading={proses === s} disabled={Boolean(proses)} onClick={() => simpan(s)}>{AKSI[s].tombol}</AdminButton>
        ))}
      </DialogActions>
    </Dialog>
  );
}

export default function GaransiPage() {
  const [params, setParams] = useSearchParams();
  const buka = params.get('buka');
  const [filter, setFilter] = useState({ status: '', page: 1 });
  const [hasil, setHasil] = useState(null);
  const [gagal, setGagal] = useState(false);

  const muat = useCallback(async () => {
    setGagal(false);
    try {
      setHasil(await purnaJualService.daftarGaransi(filter));
    } catch {
      setGagal(true);
    }
  }, [filter]);
  useEffect(() => { muat(); }, [muat, buka]);

  const tutup = () => setParams({}, { replace: true });

  return (
    <AdminLayout activeTab="garansi" title="Garansi">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Klaim garansi</h1>
          <p className="mt-1 text-sm text-slate-600">Periksa foto atau video buktinya, lalu setujui atau tolak dengan penjelasan yang dibaca pelanggan.</p>
        </div>
        <label className="w-full text-sm font-semibold text-slate-800 sm:w-56">
          Status
          <select value={filter.status} onChange={(e) => setFilter({ status: e.target.value, page: 1 })} className="mt-1 min-h-11 w-full rounded-lg border border-slate-500 bg-white px-3 text-sm font-normal">
            {STATUS.map((s) => <option key={s} value={s}>{s || 'Semua'}</option>)}
          </select>
        </label>
      </header>

      {gagal && <p role="alert" className="text-sm">Klaim gagal dimuat. <AdminButton onClick={muat}>Coba lagi</AdminButton></p>}
      {!hasil && !gagal && <p className="text-sm text-slate-600">Memuat klaim...</p>}
      {hasil?.data.length === 0 && <p className="rounded-xl border border-slate-200 p-6 text-sm text-slate-600">{filter.status ? 'Tidak ada klaim dengan status ini.' : 'Belum ada klaim garansi.'}</p>}
      {hasil?.data.length > 0 && (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
          {hasil.data.map((k) => (
            <li key={k.id} className="flex flex-col gap-3 p-4 text-sm sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-900 [overflow-wrap:anywhere]">{k.pesanan.kode_resi}, {k.pesanan.pelanggan}</p>
                <p className="mt-0.5 text-slate-700">{k.masalah}, {k.jumlah_pcs} dari {k.pesanan.total_pcs} pcs {k.pesanan.kategori_pakaian}</p>
                <p className="mt-0.5 text-[13px] text-slate-600">Diajukan {formatTanggal(k.created_at)}</p>
              </div>
              <div className="flex items-center justify-between gap-3">
                <StatusKlaim status={k.status} />
                <AdminButton compact variant={k.status === 'Menunggu diperiksa' ? 'primary' : 'secondary'} onClick={() => setParams({ buka: k.id })}>
                  {k.status === 'Menunggu diperiksa' ? 'Periksa' : 'Lihat'}
                </AdminButton>
              </div>
            </li>
          ))}
        </ul>
      )}
      {hasil?.meta.last_page > 1 && (
        <nav aria-label="Halaman klaim" className="mt-4 flex flex-wrap items-center justify-end gap-3 text-sm">
          <AdminButton disabled={filter.page <= 1} onClick={() => setFilter({ ...filter, page: filter.page - 1 })}>Sebelumnya</AdminButton>
          <span>{filter.page} / {hasil.meta.last_page}</span>
          <AdminButton disabled={filter.page >= hasil.meta.last_page} onClick={() => setFilter({ ...filter, page: filter.page + 1 })}>Berikutnya</AdminButton>
        </nav>
      )}
      {buka && <DialogKlaim key={buka} id={buka} onClose={tutup} onSaved={tutup} />}
    </AdminLayout>
  );
}
