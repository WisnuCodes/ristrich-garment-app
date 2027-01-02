import api from './api';

export function simpanBerkas(blob, nama) {
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = nama;
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}

export const pesananService = {
  // Pelanggan: kirim pesanan baru (multipart/form-data)
  async createPesanan(formData) {
    return await api.post('/pemesanan', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Pelanggan: ubah pesanan yang belum dikonfirmasi
  async ubahPesanan(id, formData) {
    return await api.post(`/pemesanan/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },

  // Pelanggan: batalkan pesanan yang belum dikonfirmasi
  async batalkanPesanan(id, alasan) {
    return await api.post(`/pemesanan/${id}/batal`, { alasan });
  },

  // Pelanggan: minta alamat halaman bayar. `jenis` adalah 'dp' atau 'lunas'.
  async bayarPesanan(id, jenis) {
    return await api.post(`/pemesanan/${id}/bayar`, { jenis });
  },

  // Pelanggan: cocokkan status dengan Midtrans
  async cekPembayaran(id) {
    return await api.post(`/pemesanan/${id}/bayar/cek`);
  },

  // Pelanggan: ambil riwayat pesanan sendiri
  async getRiwayat(params = {}) {
    return await api.get('/pemesanan', { params });
  },

  // Pelanggan: detail pesanan sendiri
  async getDetail(id) {
    return await api.get(`/pemesanan/${id}`);
  },

  // Admin: daftar seluruh pesanan masuk dengan filter & pencarian
  async getAdminPesanan(params = {}) {
    return await api.get('/admin/pesanan', { params });
  },

  // Admin: update status pesanan
  async updateStatus(id, data) {
    return await api.patch(`/admin/pesanan/${id}/status`, data);
  },

  // Admin: hapus pesanan
  async deletePesanan(id) {
    return await api.delete(`/admin/pesanan/${id}`);
  },

  // Admin: catat harga final, DP, dan pelunasan
  async updatePembayaran(id, data) {
    return await api.patch(`/admin/pesanan/${id}/pembayaran`, data);
  },

  // Admin: catat pengiriman atau pengambilan
  async updatePengiriman(id, data) {
    return await api.patch(`/admin/pesanan/${id}/pengiriman`, data);
  },

  // Desain butuh token, jadi diunduh lewat axios dan bukan tautan biasa.
  async unduhDesain(order, { admin = false } = {}) {
    const url = admin ? `/admin/pesanan/${order.id}/download-desain` : `/pemesanan/${order.id}/desain`;
    simpanBerkas(await api.get(url, { responseType: 'blob' }), `Desain_${order.kode_resi}.${order.file_desain.split('.').pop()}`);
  },

  async unduhDokumen(order, jenis, { admin = false } = {}) {
    const url = `${admin ? '/admin/pesanan' : '/pemesanan'}/${order.id}/dokumen/${jenis}`;
    simpanBerkas(await api.get(url, { responseType: 'blob' }), `${order.dokumen[jenis]}.pdf`);
  },

  // Admin: dashboard metrics
  async getDashboardStats() {
    return await api.get('/admin/dashboard');
  },

  // Admin: penjualan per bulan dalam satu tahun
  async getLaporan(tahun) {
    return await api.get('/admin/laporan', { params: { tahun } });
  },

  // Admin: target selesai per bulan (YYYY-MM)
  async getKalender(bulan) {
    return await api.get('/admin/kalender', { params: { bulan } });
  },

  // Admin: daftar pelanggan
  async getPelanggan(params = {}) {
    return await api.get('/admin/pelanggan', { params });
  },

  // Admin: detail pelanggan
  async getPelangganDetail(id) {
    return await api.get(`/admin/pelanggan/${id}`);
  },

  // Admin: tambah pelanggan manual
  async createPelanggan(data) {
    return await api.post('/admin/pelanggan', data);
  },

  // Admin: update data pelanggan
  async updatePelanggan(id, data) {
    return await api.put(`/admin/pelanggan/${id}`, data);
  },

  // Admin: hapus pelanggan
  async deletePelanggan(id) {
    return await api.delete(`/admin/pelanggan/${id}`);
  },
};

