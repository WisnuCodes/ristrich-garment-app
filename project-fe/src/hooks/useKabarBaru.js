import { useEffect } from 'react';
import { useKabarStore } from '../stores/kabarStore';

/** Menjalankan `muat` setiap ada kabar baru, misalnya pesanan masuk. Muatan kabar yang pertama tidak dihitung. */
export function useKabarBaru(muat) {
  useEffect(() => useKabarStore.subscribe((kini, lama) => {
    if (lama.notifikasi && kini.notifikasi && kini.notifikasi[0]?.id !== lama.notifikasi[0]?.id) muat();
  }), [muat]);
}
