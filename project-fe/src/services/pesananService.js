import api from './api';

export const pesananService = {
  // Pelanggan: kirim pesanan baru (multipart/form-data)
  async createPesanan(formData) {
    return await api.post('/pemesanan', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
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
    const blob = await api.get(url, { responseType: 'blob' });
    const href = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = href;
    a.download = `Desain_${order.kode_resi}.${order.file_desain.split('.').pop()}`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  },

  // Admin: dashboard metrics
  async getDashboardStats() {
    return await api.get('/admin/dashboard');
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

