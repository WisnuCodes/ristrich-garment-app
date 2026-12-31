import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../components/templates/AdminLayout';
import AdminButton from '../../components/atoms/AdminButton';
import Input from '../../components/atoms/Input';
import Textarea from '../../components/atoms/Textarea';
import Select from '../../components/atoms/Select';
import Spinner from '../../components/atoms/Spinner';
import ModalConfirm from '../../components/molecules/ModalConfirm';
import Pemberitahuan from '../../components/molecules/Pemberitahuan';
import ProdukDialog from '../../components/organisms/ProdukDialog';
import { formatRupiah } from '../../constants/orderOptions';
import { catalogService } from '../../services/trackingService';
import { IkonFoto, IkonGantungan, IkonHapus, IkonTambah, IkonUbah } from '../../components/atoms/ikon';
import { beriTahu } from '../../stores/kabarStore';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';

const PORTOFOLIO_CATEGORIES = ['Kemeja', 'Kaos', 'Polo Shirt', 'Jaket', 'Rompi', 'Jersey'];

function PilihDesain({ sekarang, dilepas, onLepas, onPilih }) {
  return (
    <div>
      <label htmlFor="foto-desain" className="block text-sm font-semibold text-slate-800">Gambar desain (opsional, maks 5 MB)</label>
      <p id="foto-desain-ket" className="mb-2 mt-0.5 text-xs text-slate-600">
        Jika diisi, pengunjung bisa menggeser untuk membandingkan desain dengan hasil jadinya. Pakai gambar mendatar 4:3 supaya pas.
      </p>
      {sekarang && (
        <div className="mb-2 flex items-center gap-3">
          <img src={sekarang} alt="Gambar desain saat ini" className="h-12 w-16 rounded-md border border-slate-200 bg-white object-contain" />
          <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-slate-800">
            <input type="checkbox" checked={dilepas} onChange={(e) => onLepas(e.target.checked)} className="h-4 w-4 accent-slate-900" />
            Lepas gambar desain ini
          </label>
        </div>
      )}
      <input
        id="foto-desain"
        type="file"
        accept="image/*"
        aria-describedby="foto-desain-ket"
        onChange={(e) => onPilih(e.target.files[0] || null)}
        className="w-full text-xs text-slate-600 file:mr-3 file:cursor-pointer file:min-h-11 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
      />
    </div>
  );
}

export default function KontenPage() {
  const [activeTab, setActiveTab] = useState('portofolio'); // 'portofolio' | 'layanan'

  // Data lists
  const [portofolios, setPortofolios] = useState([]);
  const [layanans, setLayanans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals Create
  const [modalPortoOpen, setModalPortoOpen] = useState(false);
  const [produkDibuka, setProdukDibuka] = useState(null);

  // Modals Edit
  const [modalEditPortoOpen, setModalEditPortoOpen] = useState(false);
  const [editingPorto, setEditingPorto] = useState(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hapus, setHapus] = useState(null);

  // Portofolio Create Form state
  const [portoForm, setPortoForm] = useState({
    judul: '',
    kategori: 'Kemeja',
    klien: '',
    jumlah_produksi: '',
    teknik_identitas: 'Bordir Komputer Tajima',
    bahan_terpakai: '',
    deskripsi_singkat: '',
    gambar: null,
    foto_desain: null,
  });

  // Portofolio Edit Form state
  const [editPortoForm, setEditPortoForm] = useState({
    judul: '',
    kategori: 'Kemeja',
    klien: '',
    jumlah_produksi: '',
    teknik_identitas: 'Bordir Komputer Tajima',
    bahan_terpakai: '',
    deskripsi_singkat: '',
    gambar: null,
    foto_desain: null,
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [porto, layanan] = await Promise.all([catalogService.getPortofolio(), catalogService.getLayanan()]);
      setPortofolios(porto.data || []);
      setLayanans(layanan.data || []);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal memuat konten.');
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Portofolio Handlers - Create
  const handleCreatePortofolio = async (e) => {
    e.preventDefault();
    if (!portoForm.gambar) {
      beriTahu('Harap pilih foto portofolio.', true);
      return;
    }

    setIsSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('judul', portoForm.judul);
      fd.append('kategori', portoForm.kategori);
      if (portoForm.klien) fd.append('klien', portoForm.klien);
      fd.append('jumlah_produksi', portoForm.jumlah_produksi || '100');
      if (portoForm.teknik_identitas) fd.append('teknik_identitas', portoForm.teknik_identitas);
      if (portoForm.bahan_terpakai) fd.append('bahan_terpakai', portoForm.bahan_terpakai);
      fd.append('deskripsi_singkat', portoForm.deskripsi_singkat);
      fd.append('gambar', portoForm.gambar);
      if (portoForm.foto_desain) fd.append('foto_desain', portoForm.foto_desain);

      await catalogService.createPortofolio(fd);
      setModalPortoOpen(false);
      setPortoForm({
        judul: '',
        kategori: 'Kemeja',
        klien: '',
        jumlah_produksi: '',
        teknik_identitas: 'Bordir Komputer Tajima',
        bahan_terpakai: '',
        deskripsi_singkat: '',
        gambar: null,
        foto_desain: null,
      });
      setIsSubmitting(false);
      beriTahu('Portofolio ditambahkan.');
      fetchData();
    } catch (err) {
      setIsSubmitting(false);
      beriTahu(err.response?.data?.message || 'Gagal menambahkan portofolio.', true);
    }
  };

  // Portofolio Handlers - Edit
  const openEditPorto = (item) => {
    setEditingPorto(item);
    setEditPortoForm({
      judul: item.judul || '',
      kategori: item.kategori || 'Kemeja',
      klien: item.klien || '',
      jumlah_produksi: item.jumlah_produksi || '',
      teknik_identitas: item.teknik_identitas || 'Bordir Komputer Tajima',
      bahan_terpakai: item.bahan_terpakai || '',
      deskripsi_singkat: item.deskripsi_singkat || item.deskripsi || '',
      gambar: null,
      foto_desain: null,
      lepas_desain: false,
    });
    setModalEditPortoOpen(true);
  };

  const handleUpdatePortofolio = async (e) => {
    e.preventDefault();
    if (!editingPorto) return;

    setIsSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('judul', editPortoForm.judul);
      fd.append('kategori', editPortoForm.kategori);
      if (editPortoForm.klien) fd.append('klien', editPortoForm.klien);
      fd.append('jumlah_produksi', editPortoForm.jumlah_produksi || '100');
      if (editPortoForm.teknik_identitas) fd.append('teknik_identitas', editPortoForm.teknik_identitas);
      if (editPortoForm.bahan_terpakai) fd.append('bahan_terpakai', editPortoForm.bahan_terpakai);
      fd.append('deskripsi_singkat', editPortoForm.deskripsi_singkat);
      if (editPortoForm.gambar) {
        fd.append('gambar', editPortoForm.gambar);
      }
      if (editPortoForm.foto_desain) fd.append('foto_desain', editPortoForm.foto_desain);
      else if (editPortoForm.lepas_desain) fd.append('lepas_desain', '1');
      fd.append('_method', 'PUT');

      await catalogService.updatePortofolio(editingPorto.id, fd);
      setModalEditPortoOpen(false);
      setEditingPorto(null);
      setIsSubmitting(false);
      beriTahu('Portofolio diperbarui.');
      fetchData();
    } catch (err) {
      setIsSubmitting(false);
      beriTahu(err.response?.data?.message || 'Gagal memperbarui data portofolio.', true);
    }
  };

  const handleDeletePorto = async (id) => {
    try {
      await catalogService.deletePortofolio(id);
      beriTahu('Portofolio dihapus.');
      fetchData();
    } catch (err) {
      beriTahu('Gagal menghapus portofolio.', true);
    }
  };

  const handleDeleteLayanan = async (id) => {
    try {
      await catalogService.deleteLayanan(id);
      beriTahu('Produk dihapus.');
      fetchData();
    } catch (err) {
      beriTahu('Gagal menghapus produk.', true);
    }
  };

  return (
    <AdminLayout activeTab="konten" title="Manajemen Konten Publik">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between pb-6 mb-6 gap-4" data-ui="page-header">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Produk dan portofolio</h1>
          <p className="mt-1 text-sm text-slate-600">Atur produk, harga, bahan, dan foto proyek yang tampil di situs.</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {activeTab === 'portofolio' ? (
            <AdminButton
              variant="primary"
              onClick={() => setModalPortoOpen(true)}
            >
              <IkonTambah />
              Tambah portofolio
            </AdminButton>
          ) : (
            <AdminButton
              variant="primary"
              onClick={() => setProdukDibuka({})}
            >
              <IkonTambah />
              Tambah produk
            </AdminButton>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-6 pb-2" data-ui="tab-group">
        <button
          type="button"
          aria-pressed={activeTab === 'portofolio'}
          onClick={() => setActiveTab('portofolio')}
          className={`inline-flex items-center justify-center gap-2 px-4 min-h-11 rounded-lg text-sm font-semibold transition-colors ${
            activeTab === 'portofolio'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <IkonFoto sx={{ fontSize: 19 }} />
          <span>Galeri Portofolio ({portofolios.length})</span>
        </button>

        <button
          type="button"
          aria-pressed={activeTab === 'layanan'}
          onClick={() => setActiveTab('layanan')}
          className={`inline-flex items-center justify-center gap-2 px-4 min-h-11 rounded-lg text-sm font-semibold transition-colors ${
            activeTab === 'layanan'
              ? 'bg-slate-900 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <IkonGantungan sx={{ fontSize: 19 }} />
          <span>Produk ({layanans.length})</span>
        </button>
      </div>

      {/* Main Content */}
      {loading ? (
        <div className="py-24 flex justify-center bg-white rounded-2xl border border-slate-200" data-ui="loading-state">
          <Spinner size={36} label="Memuat data..." />
        </div>
      ) : error ? (
        <Pemberitahuan>{error}</Pemberitahuan>
      ) : activeTab === 'portofolio' ? (
        /* Portofolio Tab Content */
        portofolios.length === 0 ? (
          <div data-ui="feedback-state" className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            <IkonFoto sx={{ fontSize: 44, color: '#cbd5e1', mb: 1 }} />
            <h3 className="text-sm font-bold text-slate-800 mt-2">Belum Ada Portofolio</h3>
            <p className="text-2xs text-slate-400 mt-1">Tambahkan dokumentasi hasil jahitan pertama Anda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
            {portofolios.map((item) => (
              <div
                key={item.id}
                data-ui="admin-card"
                className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="h-44 bg-slate-100 overflow-hidden relative">
                    <img
                      src={item.gambar_url || '/images/placeholder-portfolio.jpg'}
                      alt={item.judul}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1523381294911-8d3cead13475?w=600&auto=format&fit=crop&q=80';
                      }}
                    />
                    <div className="absolute top-2.5 left-2.5 bg-slate-900/90 text-white text-3xs font-semibold px-2 py-0.5 rounded">
                      {item.kategori}
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between text-3xs text-amber-700 font-bold">
                      <span className="tabular-nums">{item.jumlah_produksi || 100} pcs produksi</span>
                      {item.klien && <span className="text-slate-500 line-clamp-1">{item.klien}</span>}
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mt-1 font-display">
                      {item.judul}
                    </h3>
                    <p className="text-2xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {item.deskripsi_singkat || item.deskripsi}
                    </p>
                    {item.teknik_identitas && (
                      <div className="mt-2 text-2xs text-slate-600 bg-slate-50 p-2 rounded-lg">
                        <span className="text-slate-400 block text-3xs">Aplikasi Identitas:</span>
                        <span className="font-semibold text-slate-800">{item.teknik_identitas}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 pt-0 flex flex-wrap items-center justify-end gap-2">
                  <AdminButton
                    variant="secondary"
                    compact
                    onClick={() => openEditPorto(item)}
                  >
                    <IkonUbah />
                    <span>Edit</span>
                  </AdminButton>
                  <AdminButton
                    variant="danger"
                    compact
                    onClick={() => setHapus({ jenis: 'portofolio', nama: item.judul, jalankan: () => handleDeletePorto(item.id) })}
                  >
                    <IkonHapus />
                    <span>Hapus</span>
                  </AdminButton>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        /* Layanan Tab Content */
        layanans.length === 0 ? (
          <div data-ui="feedback-state" className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500">
            <IkonGantungan sx={{ fontSize: 44, color: '#cbd5e1', mb: 1 }} />
            <h3 className="text-sm font-bold text-slate-800 mt-2">Belum ada produk</h3>
            <p className="text-2xs text-slate-400 mt-1">Tambahkan paket konveksi baru untuk klien Anda.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {layanans.map((item) => (
              <div
                key={item.id}
                data-ui="admin-card"
                className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors"
              >
                <div>
                  <div className="h-44 bg-slate-100 overflow-hidden relative">
                    <img
                      src={item.gambar_url || '/images/placeholder-service.jpg'}
                      alt={item.nama_layanan}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&auto=format&fit=crop&q=80';
                      }}
                    />
                    <div className="absolute top-2.5 left-2.5 bg-slate-900/90 text-white text-3xs font-semibold px-2.5 py-0.5 rounded tabular-nums">
                      {item.estimasi_hari ? `${item.estimasi_hari} Hari` : '10-14 Hari'}
                    </div>
                    <div className="absolute top-2.5 right-2.5 bg-slate-900/90 text-amber-400 text-3xs font-bold px-2.5 py-0.5 rounded tabular-nums">
                      Minimal {item.minimal_order || 24} pcs
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="text-sm font-bold text-slate-900 font-display">
                      {item.nama_layanan}
                    </h3>
                    <p className="mt-1 text-sm font-semibold text-slate-900 tabular-nums">
                      {item.harga_dasar ? <>{formatRupiah(item.harga_dasar)} <span className="font-normal text-slate-600">/pcs</span></> : 'Harga belum diisi'}
                    </p>
                    <p className="text-2xs text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                      {item.deskripsi}
                    </p>
                    <div className="mt-2.5 p-2 rounded-lg bg-slate-50 text-2xs text-slate-600 space-y-1">
                      <div>
                        <span className="text-slate-400 block text-3xs">Bahan:</span>
                        <strong className="text-slate-800 line-clamp-1">{item.bahan_rekomendasi}</strong>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-3xs">Standar Mesin:</span>
                        <span className="text-slate-700 font-medium line-clamp-1">{item.standar_mesin || 'Bordir Tajima & Juki Jarum 2'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 pt-0 flex flex-wrap items-center justify-end gap-2">
                  <AdminButton
                    variant="secondary"
                    compact
                    onClick={() => setProdukDibuka(item)}
                  >
                    <IkonUbah />
                    <span>Edit</span>
                  </AdminButton>
                  <AdminButton
                    variant="danger"
                    compact
                    onClick={() => setHapus({ jenis: 'produk', nama: item.nama_layanan, jalankan: () => handleDeleteLayanan(item.id) })}
                  >
                    <IkonHapus />
                    <span>Hapus</span>
                  </AdminButton>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Modal Tambah Portofolio */}
      <Dialog className="admin-dialog"
        open={modalPortoOpen}
        onClose={() => setModalPortoOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: '16px', padding: '12px' } }}
      >
        <form onSubmit={handleCreatePortofolio}>
          <DialogTitle sx={{ px: 2, py: 1, fontWeight: 800, fontSize: '1.125rem' }}>
            Tambah Portofolio Hasil Produksi
          </DialogTitle>
          <DialogContent sx={{ px: 2, py: 2 }}>
            <div className="space-y-3.5">
              <Input
                label="Judul Portofolio"
                placeholder="Contoh: Kemeja PDH Dinas Perhubungan"
                value={portoForm.judul}
                onChange={(e) => setPortoForm({ ...portoForm, judul: e.target.value })}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Select
                  label="Kategori Busana"
                  value={portoForm.kategori}
                  onChange={(e) => setPortoForm({ ...portoForm, kategori: e.target.value })}
                  options={PORTOFOLIO_CATEGORIES}
                />
                <Input
                  label="Nama Klien / Instansi (Opsional)"
                  placeholder="Contoh: Dinas Perhubungan Cimahi"
                  value={portoForm.klien}
                  onChange={(e) => setPortoForm({ ...portoForm, klien: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Jumlah Produksi (Pcs)"
                  type="number"
                  placeholder="Contoh: 250"
                  value={portoForm.jumlah_produksi}
                  onChange={(e) => setPortoForm({ ...portoForm, jumlah_produksi: e.target.value })}
                  required
                />
                <Input
                  label="Aplikasi Identitas Logo"
                  placeholder="Contoh: Bordir Tajima Dada & Punggung"
                  value={portoForm.teknik_identitas}
                  onChange={(e) => setPortoForm({ ...portoForm, teknik_identitas: e.target.value })}
                />
              </div>

              <Input
                label="Bahan Kain Terpakai (Opsional)"
                placeholder="Contoh: Nagata Drill Japan Navy"
                value={portoForm.bahan_terpakai}
                onChange={(e) => setPortoForm({ ...portoForm, bahan_terpakai: e.target.value })}
              />

              <Textarea
                label="Deskripsi Lengkap Pengerjaan"
                placeholder="Sebutkan detail bahan, bordir komputer, atau spesifikasi pengerjaan..."
                value={portoForm.deskripsi_singkat}
                onChange={(e) => setPortoForm({ ...portoForm, deskripsi_singkat: e.target.value })}
                rows={3}
                required
              />

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">
                  Foto Produk (Format Gambar, Max 5MB) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setPortoForm({ ...portoForm, gambar: e.target.files[0] })}
                  className="w-full text-xs text-slate-600 file:mr-3 file:cursor-pointer file:min-h-11 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
                  required
                />
              </div>
              <PilihDesain onPilih={(foto_desain) => setPortoForm({ ...portoForm, foto_desain })} />
            </div>
          </DialogContent>
          <DialogActions sx={{ px: 2, pb: 1 }}>
            <AdminButton variant="secondary" onClick={() => setModalPortoOpen(false)} disabled={isSubmitting}>
              Batal
            </AdminButton>
            <AdminButton type="submit" variant="primary" loading={isSubmitting}>
              Simpan portofolio
            </AdminButton>
          </DialogActions>
        </form>
      </Dialog>

      {/* Modal Edit Portofolio */}
      <Dialog className="admin-dialog"
        open={modalEditPortoOpen}
        onClose={() => setModalEditPortoOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: '16px', padding: '12px' } }}
      >
        <form onSubmit={handleUpdatePortofolio}>
          <DialogTitle sx={{ px: 2, py: 1, fontWeight: 800, fontSize: '1.125rem' }}>
            Edit Data Portofolio &amp; Rincian Produksi
          </DialogTitle>
          <DialogContent sx={{ px: 2, py: 2 }}>
            <div className="space-y-3.5">
              <Input
                label="Judul Portofolio"
                placeholder="Contoh: Kemeja PDH Dinas Perhubungan"
                value={editPortoForm.judul}
                onChange={(e) => setEditPortoForm({ ...editPortoForm, judul: e.target.value })}
                required
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Select
                  label="Kategori Busana"
                  value={editPortoForm.kategori}
                  onChange={(e) => setEditPortoForm({ ...editPortoForm, kategori: e.target.value })}
                  options={PORTOFOLIO_CATEGORIES}
                />
                <Input
                  label="Nama Klien / Instansi"
                  placeholder="Contoh: Dinas Perhubungan Cimahi"
                  value={editPortoForm.klien}
                  onChange={(e) => setEditPortoForm({ ...editPortoForm, klien: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Jumlah Produksi (Pcs)"
                  type="number"
                  placeholder="Contoh: 250"
                  value={editPortoForm.jumlah_produksi}
                  onChange={(e) => setEditPortoForm({ ...editPortoForm, jumlah_produksi: e.target.value })}
                  required
                />
                <Input
                  label="Aplikasi Identitas Logo"
                  placeholder="Contoh: Bordir Tajima Dada & Punggung"
                  value={editPortoForm.teknik_identitas}
                  onChange={(e) => setEditPortoForm({ ...editPortoForm, teknik_identitas: e.target.value })}
                />
              </div>

              <Input
                label="Bahan Kain Terpakai"
                placeholder="Contoh: Nagata Drill Japan Navy"
                value={editPortoForm.bahan_terpakai}
                onChange={(e) => setEditPortoForm({ ...editPortoForm, bahan_terpakai: e.target.value })}
              />

              <Textarea
                label="Deskripsi Lengkap Pengerjaan"
                placeholder="Sebutkan detail bahan, bordir komputer, atau spesifikasi pengerjaan..."
                value={editPortoForm.deskripsi_singkat}
                onChange={(e) => setEditPortoForm({ ...editPortoForm, deskripsi_singkat: e.target.value })}
                rows={3}
                required
              />

              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">
                  Ganti Foto Produk (Opsional, kosongkan jika tidak ingin mengganti)
                </label>
                {editingPorto?.gambar_url && (
                  <div className="mb-2 flex items-center gap-2">
                    <img
                      src={editingPorto.gambar_url}
                      alt="Thumbnail saat ini"
                      className="w-12 h-12 object-cover rounded-md border border-slate-200"
                    />
                    <span className="text-2xs text-slate-500">Foto saat ini aktif</span>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setEditPortoForm({ ...editPortoForm, gambar: e.target.files[0] })}
                  className="w-full text-xs text-slate-600 file:mr-3 file:cursor-pointer file:min-h-11 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200"
                />
              </div>
              <PilihDesain
                sekarang={editingPorto?.foto_desain_url}
                dilepas={editPortoForm.lepas_desain}
                onLepas={(lepas_desain) => setEditPortoForm({ ...editPortoForm, lepas_desain })}
                onPilih={(foto_desain) => setEditPortoForm({ ...editPortoForm, foto_desain })}
              />
            </div>
          </DialogContent>
          <DialogActions sx={{ px: 2, pb: 1 }}>
            <AdminButton variant="secondary" onClick={() => setModalEditPortoOpen(false)} disabled={isSubmitting}>
              Batal
            </AdminButton>
            <AdminButton type="submit" variant="primary" loading={isSubmitting}>
              Simpan perubahan
            </AdminButton>
          </DialogActions>
        </form>
      </Dialog>

      {produkDibuka && (
        <ProdukDialog
          produk={produkDibuka}
          onClose={() => setProdukDibuka(null)}
          onSaved={() => { setProdukDibuka(null); beriTahu('Produk disimpan.'); fetchData(); }}
        />
      )}

      {hapus && (
        <ModalConfirm open title={`Hapus ${hapus.jenis} ini?`} message={`${hapus.nama} tidak akan tampil lagi di situs.`}
          confirmText={`Hapus ${hapus.jenis}`} confirmVariant="danger" onClose={() => setHapus(null)} onConfirm={() => { setHapus(null); hapus.jalankan(); }} />
      )}
    </AdminLayout>
  );
}
