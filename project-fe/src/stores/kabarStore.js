import { create } from 'zustand';
import api from '../services/api';

const KOSONG = { notifikasi: [], belumDibaca: 0, chatBelumDibaca: 0, chatTerbuka: false, draf: {}, ruang: {} };
const baca = ({ data }) => ({
  notifikasi: data.notifikasi,
  belumDibaca: data.belum_dibaca,
  chatBelumDibaca: data.chat_belum_dibaca,
});

export const useKabarStore = create((set) => ({
  ...KOSONG,
  tersambung: false,
  /** Lawan bicara di percakapan yang sedang terbuka sedang mengetik. */
  mengetik: false,
  /** Naik satu setiap kali percakapan yang terbuka perlu mengambil pesan baru. */
  tikChat: 0,
  /** Percakapan yang sudah dimuat, per alamat API, supaya langsung tampil saat dibuka lagi. */
  ruang: {},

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

  segarkanChat: () => set((s) => ({ tikChat: s.tikChat + 1 })),

  tulisDraf: (alamat, isi) => set((s) => ({ draf: { ...s.draf, [alamat]: isi } })),

  bukaChat: (isi) => set((s) => ({
    chatTerbuka: true,
    draf: isi && !s.draf['/chat'] ? { ...s.draf, '/chat': isi } : s.draf,
  })),

  tutupChat: () => set({ chatTerbuka: false }),

  kosongkan: () => set(KOSONG),
}));
