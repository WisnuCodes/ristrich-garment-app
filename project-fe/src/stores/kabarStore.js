import { create } from 'zustand';
import api from '../services/api';

const KOSONG = { notifikasi: [], belumDibaca: 0 };
const baca = ({ data }) => ({ notifikasi: data.notifikasi, belumDibaca: data.belum_dibaca });

export const useKabarStore = create((set) => ({
  ...KOSONG,
  tersambung: false,

  muat: async () => {
    try {
      set(baca(await api.get('/kabar')));
    } catch {
      // Lonceng tetap menampilkan isi terakhir; pembaruan berikutnya mencoba lagi.
    }
  },

  tandaiDibaca: async (id) => {
    try {
      set(baca(await api.post('/kabar/dibaca', { id })));
    } catch {
      // Sama seperti muat().
    }
  },

  kosongkan: () => set(KOSONG),
}));
