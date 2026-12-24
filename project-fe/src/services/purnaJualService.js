import api from './api';

export const purnaJualService = {
  ajukanGaransi: (pesananId, { foto, ...isian }, onUploadProgress) => {
    const form = new FormData();
    Object.entries(isian).forEach(([nama, nilai]) => form.append(nama, nilai));
    foto.forEach((f) => form.append('foto[]', f));
    return api.post(`/pemesanan/${pesananId}/garansi`, form, { onUploadProgress, timeout: 600000 });
  },
  daftarGaransi: (params) => api.get('/admin/garansi', { params }),
  rincianGaransi: (id) => api.get(`/admin/garansi/${id}`),
  prosesGaransi: (id, data) => api.patch(`/admin/garansi/${id}`, data),

  ulasanPublik: (params) => api.get('/ulasan', { params }),
  simpanUlasan: (pesananId, data) => api.post(`/pemesanan/${pesananId}/ulasan`, data),
  daftarUlasan: (params) => api.get('/admin/ulasan', { params }),
  ubahUlasan: (id, data) => api.patch(`/admin/ulasan/${id}`, data),
};
