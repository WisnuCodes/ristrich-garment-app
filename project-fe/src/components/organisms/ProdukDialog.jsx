import { useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineOutlinedIcon from '@mui/icons-material/DeleteOutlineOutlined';
import AdminButton from '../atoms/AdminButton';
import Input from '../atoms/Input';
import Textarea from '../atoms/Textarea';
import { TAMBAHAN, formatRupiah } from '../../constants/orderOptions';
import { catalogService } from '../../services/trackingService';

const BAHAN_KOSONG = { nama: '', selisih: '0' };

function Bagian({ judul, ket, children }) {
  return (
    <fieldset className="border-t border-slate-200 pt-5 first:border-t-0 first:pt-0">
      <legend className="float-left mb-1 w-full text-sm font-bold text-slate-900">{judul}</legend>
      {ket && <p className="clear-both mb-3 text-[13px] leading-5 text-slate-600">{ket}</p>}
      <div className="clear-both space-y-4 pt-2">{children}</div>
    </fieldset>
  );
}

/** Tambah atau ubah satu produk. `produk` tanpa id berarti produk baru. */
export default function ProdukDialog({ produk, onClose, onSaved }) {
  const baru = !produk.id;
  const [isi, setIsi] = useState({
    nama_layanan: produk.nama_layanan || '',
    deskripsi: produk.deskripsi || '',
    harga_dasar: String(produk.harga_dasar || ''),
    minimal_order: String(produk.minimal_order || 24),
    estimasi_hari: String(produk.estimasi_hari || 14),
    standar_mesin: produk.standar_mesin || '',
    toleransi_qc: produk.toleransi_qc || '',
  });
  const [bahan, setBahan] = useState(
    produk.bahan?.length ? produk.bahan.map((b) => ({ nama: b.nama, selisih: String(b.selisih) })) : [BAHAN_KOSONG]
  );
  const [tambahan, setTambahan] = useState(produk.tambahan || []);
  const [gambar, setGambar] = useState(null);
  const [menyimpan, setMenyimpan] = useState(false);
  const [gagal, setGagal] = useState('');
  const [salah, setSalah] = useState({});

  const isian = (key) => ({
    id: `produk-${key}`,
    value: isi[key],
    error: salah[key]?.[0],
    onChange: (e) => setIsi({ ...isi, [key]: e.target.value }),
  });
  const ubahBahan = (i, key, nilai) => setBahan(bahan.map((b, n) => (n === i ? { ...b, [key]: nilai } : b)));
  const salahBahan = Object.entries(salah).find(([k]) => k.startsWith('bahan'))?.[1][0];

  const simpan = async (e) => {
    e.preventDefault();
    setMenyimpan(true);
    setGagal('');
    setSalah({});
    const data = new FormData();
    Object.entries(isi).forEach(([k, v]) => data.append(k, v.trim()));
    data.append('bahan', JSON.stringify(bahan.map((b) => ({ nama: b.nama.trim(), selisih: b.selisih }))));
    data.append('tambahan', JSON.stringify(tambahan));
    if (gambar) data.append('gambar', gambar);
    if (!baru) data.append('_method', 'PUT');
    try {
      await (baru ? catalogService.createLayanan(data) : catalogService.updateLayanan(produk.id, data));
      onSaved();
    } catch (err) {
      setSalah(err.response?.data?.errors || {});
      setGagal(err.response?.data?.errors ? 'Belum tersimpan. Periksa isian yang ditandai.' : err.response?.data?.message || 'Belum tersimpan. Periksa koneksi, lalu coba lagi.');
      setMenyimpan(false);
    }
  };

  return (
    <Dialog className="admin-dialog" open onClose={menyimpan ? undefined : onClose} maxWidth="md" fullWidth scroll="paper"
      aria-labelledby="produk-judul" PaperProps={{ component: 'form', onSubmit: simpan, sx: { borderRadius: '16px' } }}>
      <DialogTitle id="produk-judul" sx={{ fontWeight: 800, fontSize: '1.125rem' }}>
        {baru ? 'Tambah produk' : 'Ubah produk'}
      </DialogTitle>
      <DialogContent dividers>
        <div className="space-y-6">
          <Bagian judul="Data produk">
            <Input label="Nama produk" placeholder="Contoh: Kemeja PDH & PDL Instansi" maxLength={100} required {...isian('nama_layanan')} />
            <Textarea label="Deskripsi" placeholder="Jenis jahitan, kegunaan, dan ciri produk" rows={3} required {...isian('deskripsi')} />
            <div>
              <label htmlFor="produk-gambar" className="mb-1.5 block text-xs font-semibold text-slate-700">
                Foto produk {baru && <span className="text-rose-500">*</span>}
              </label>
              <div className="flex flex-wrap items-center gap-3">
                {produk.gambar_url && !gambar && (
                  <img src={produk.gambar_url} alt="Foto yang dipakai sekarang" className="h-14 w-14 rounded-lg border border-slate-200 object-cover" />
                )}
                <input id="produk-gambar" type="file" accept="image/*" required={baru} aria-describedby="produk-gambar-ket"
                  onChange={(e) => setGambar(e.target.files[0] || null)}
                  className="min-w-0 flex-1 text-sm text-slate-600 file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:text-sm file:font-semibold file:text-slate-700 hover:file:bg-slate-200" />
              </div>
              <p id="produk-gambar-ket" className={`mt-1.5 text-xs ${salah.gambar ? 'font-medium text-rose-600' : 'text-slate-500'}`}>
                {salah.gambar?.[0] || `JPG atau PNG, maksimal 5 MB.${baru ? '' : ' Kosongkan jika foto tidak diganti.'}`}
              </p>
            </div>
          </Bagian>

          <Bagian judul="Harga dan bahan" ket="Harga ini langsung dipakai di formulir pesanan, kalkulator beranda, dan halaman produk. Pesanan yang sudah masuk tidak berubah.">
            <div className="sm:w-1/2 sm:pr-2">
              <Input label="Harga dasar per pcs (Rp)" type="number" min="1" step="1" inputMode="numeric" required
                helperText={Number(isi.harga_dasar) > 0 ? formatRupiah(Number(isi.harga_dasar)) : 'Sebelum bordir, sablon, dan tambahan'}
                {...isian('harga_dasar')} />
            </div>
            <div>
              <div className="mb-1.5 grid grid-cols-[minmax(0,1fr)_7rem_2.75rem] gap-2 text-xs font-semibold text-slate-700 sm:grid-cols-[minmax(0,1fr)_10rem_2.75rem]">
                <span>Nama bahan</span><span>Selisih (Rp)</span>
              </div>
              <ul className="space-y-2">
                {bahan.map((b, i) => (
                  <li key={i} className="grid grid-cols-[minmax(0,1fr)_7rem_2.75rem] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_10rem_2.75rem]">
                    <Input id={`bahan-${i}`} aria-label={`Nama bahan ${i + 1}`} maxLength={100} required value={b.nama}
                      aria-invalid={Boolean(salah[`bahan.${i}.nama`])}
                      onChange={(e) => ubahBahan(i, 'nama', e.target.value)} />
                    <Input id={`selisih-${i}`} aria-label={`Selisih harga bahan ${i + 1}`} type="number" min="0" step="1" inputMode="numeric" required
                      value={b.selisih} aria-invalid={Boolean(salah[`bahan.${i}.selisih`])}
                      onChange={(e) => ubahBahan(i, 'selisih', e.target.value)} />
                    <button type="button" aria-label={`Hapus bahan ${b.nama || i + 1}`} disabled={bahan.length === 1}
                      onClick={() => setBahan(bahan.filter((_, n) => n !== i))}
                      className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-600 hover:bg-rose-50 hover:text-rose-800 disabled:cursor-not-allowed disabled:opacity-40">
                      <DeleteOutlineOutlinedIcon fontSize="small" />
                    </button>
                  </li>
                ))}
              </ul>
              {salahBahan && <p className="mt-1.5 text-xs font-medium text-rose-600">{salahBahan}</p>}
              <p className="mb-3 mt-1.5 text-xs text-slate-500">Isi 0 jika harganya sama dengan harga dasar. Bahan baru otomatis muncul di halaman Stok.</p>
              <AdminButton compact disabled={bahan.length >= 20} onClick={() => setBahan([...bahan, BAHAN_KOSONG])}><AddIcon /> Tambah bahan</AdminButton>
            </div>
          </Bagian>

          <Bagian judul="Pilihan tambahan" ket="Yang dicentang bisa dipilih pelanggan untuk produk ini.">
            <div className="grid gap-x-6 sm:grid-cols-2">
              {TAMBAHAN.map((t) => (
                <label key={t.id} className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-800">
                  <input type="checkbox" className="h-4 w-4 accent-slate-900" checked={tambahan.includes(t.id)}
                    onChange={() => setTambahan(tambahan.includes(t.id) ? tambahan.filter((x) => x !== t.id) : [...tambahan, t.id])} />
                  <span className="flex-1">{t.label}</span>
                  <span className="tabular-nums text-slate-600">+{formatRupiah(t.harga)}</span>
                </label>
              ))}
            </div>
          </Bagian>

          <Bagian judul="Produksi">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Minimal order (pcs)" type="number" min="1" required {...isian('minimal_order')} />
              <Input label="Lama pengerjaan (hari kerja)" type="number" min="1" max="365" required {...isian('estimasi_hari')} />
              <Input label="Mesin" placeholder="Contoh: Juki jarum 2" maxLength={255} {...isian('standar_mesin')} />
              <Input label="Toleransi ukuran" placeholder="Contoh: ±0,5 cm" maxLength={255} {...isian('toleransi_qc')} />
            </div>
          </Bagian>
        </div>
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2, flexWrap: 'wrap', gap: 1 }}>
        {gagal && <p role="alert" className="w-full text-sm font-medium text-rose-800 sm:mr-auto sm:w-auto">{gagal}</p>}
        <AdminButton onClick={onClose} disabled={menyimpan}>Batal</AdminButton>
        <AdminButton type="submit" variant="primary" loading={menyimpan}>Simpan produk</AdminButton>
      </DialogActions>
    </Dialog>
  );
}
