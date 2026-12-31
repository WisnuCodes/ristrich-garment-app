import api from './api';

export const alamatService = {
  daftar: () => api.get('/alamat'),
  simpan: ({ id, ...data }) => (id ? api.put(`/alamat/${id}`, data) : api.post('/alamat', data)),
  hapus: (id) => api.delete(`/alamat/${id}`),
};
