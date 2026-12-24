import api from './api';

export const purnaJualService = {
  ajukanGaransi: (pesananId, { foto, ...isian }) => {
    const form = new FormData();
    Object.entries(isian).forEach(([nama, nilai]) => form.append(nama, nilai));
    foto.forEach((f) => form.append('foto[]', f));
    return api.post(`/pemesanan/${pesananId}/garansi`, form);
  },
  daftarGaransi: (params) => api.get('/admin/garansi', { params }),
  rincianGaransi: (id) => api.get(`/admin/garansi/${id}`),
  prosesGaransi: (id, data) => api.patch(`/admin/garansi/${id}`, data),
};
