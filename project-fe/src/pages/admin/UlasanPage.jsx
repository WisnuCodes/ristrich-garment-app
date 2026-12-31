import { useCallback, useEffect, useState } from 'react';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import AdminLayout from '../../components/templates/AdminLayout';
import AdminButton from '../../components/atoms/AdminButton';
import Badge from '../../components/atoms/Badge';
import IsiUlasan from '../../components/molecules/IsiUlasan';
import { purnaJualService } from '../../services/purnaJualService';
import { bacaGalat } from '../../utils/formatters';

function BarisUlasan({ awal }) {
  const [ulasan, setUlasan] = useState(awal);
  const [balasan, setBalasan] = useState(null);
  const [proses, setProses] = useState(null);
  const [galat, setGalat] = useState(null);

  const simpan = async (jenis, data) => {
    setProses(jenis);
    setGalat(null);
    try {
      const res = await purnaJualService.ubahUlasan(ulasan.id, data);
      setUlasan(res.data);
      if (jenis === 'balas') setBalasan(null);
    } catch (err) {
      setGalat(Object.values(bacaGalat(err))[0]);
    }
    setProses(null);
  };

  return (
    <li className="p-4 text-sm sm:p-5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-slate-900 [overflow-wrap:anywhere]">{ulasan.kode_resi}, {ulasan.pelanggan}</p>
        <Badge variant={ulasan.tampil ? 'success' : 'default'} ikon={ulasan.tampil ? undefined : VisibilityOff}>{ulasan.tampil ? 'Tampil di situs' : 'Disembunyikan'}</Badge>
      </div>
      <IsiUlasan ulasan={ulasan} />
      {balasan === null ? (
        <div className="mt-3 flex flex-wrap gap-2">
          <AdminButton compact onClick={() => setBalasan(ulasan.balasan || '')}>{ulasan.balasan ? 'Ubah balasan' : 'Balas'}</AdminButton>
          <AdminButton compact variant="subtle" loading={proses === 'tampil'} onClick={() => simpan('tampil', { tampil: !ulasan.tampil })}>
            {ulasan.tampil ? 'Sembunyikan' : 'Tampilkan'}
          </AdminButton>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); simpan('balas', { balasan: balasan.trim() || null }); }} className="mt-3">
          <label className="block font-semibold text-slate-800">
            Balasan
            <textarea autoFocus rows={3} maxLength={1000} value={balasan} onChange={(e) => setBalasan(e.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-500 px-3 py-2 font-normal text-slate-900" />
          </label>
          <p className="mt-1 text-xs text-slate-600">Balasan tampil di situs dan masuk ke notifikasi pelanggan.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <AdminButton compact type="submit" variant="primary" loading={proses === 'balas'}>Simpan balasan</AdminButton>
            <AdminButton compact disabled={Boolean(proses)} onClick={() => setBalasan(null)}>Batal</AdminButton>
          </div>
        </form>
      )}
      {galat && <p role="alert" className="mt-2 font-semibold text-rose-800">{galat}</p>}
    </li>
  );
}

export default function UlasanPage() {
  const [page, setPage] = useState(1);
  const [hasil, setHasil] = useState(null);
  const [gagal, setGagal] = useState(false);

  const muat = useCallback(async () => {
    setGagal(false);
    try {
      setHasil(await purnaJualService.daftarUlasan({ page }));
    } catch {
      setGagal(true);
    }
  }, [page]);
  useEffect(() => { muat(); }, [muat]);

  return (
    <AdminLayout activeTab="ulasan" title="Ulasan">
      <header className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">Ulasan pelanggan</h1>
        <p className="mt-1 text-sm text-slate-600">Ulasan baru langsung tampil di situs. Balas di sini, atau sembunyikan jika isinya tidak pantas.</p>
      </header>
      {gagal && <p role="alert" className="text-sm">Ulasan gagal dimuat. <AdminButton onClick={muat}>Coba lagi</AdminButton></p>}
      {!hasil && !gagal && <p className="text-sm text-slate-600">Memuat ulasan...</p>}
      {hasil?.data.length === 0 && <p className="rounded-xl border border-slate-200 p-6 text-sm text-slate-600">Belum ada ulasan. Pelanggan bisa menulisnya setelah pesanan selesai.</p>}
      {hasil?.data.length > 0 && (
        <ul className="divide-y divide-slate-200 rounded-xl border border-slate-200">
          {hasil.data.map((u) => <BarisUlasan key={u.id} awal={u} />)}
        </ul>
      )}
      {hasil?.meta.last_page > 1 && (
        <nav aria-label="Halaman ulasan" className="mt-4 flex flex-wrap items-center justify-end gap-3 text-sm">
          <AdminButton disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</AdminButton>
          <span>{page} / {hasil.meta.last_page}</span>
          <AdminButton disabled={page >= hasil.meta.last_page} onClick={() => setPage(page + 1)}>Berikutnya</AdminButton>
        </nav>
      )}
    </AdminLayout>
  );
}
