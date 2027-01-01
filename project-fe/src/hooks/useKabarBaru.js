import { useEffect } from 'react';
import { useKabarStore } from '../stores/kabarStore';

/** Menjalankan `muat` setiap data admin berubah atau ada kabar baru. Muatan kabar yang pertama tidak dihitung. */
export function useKabarBaru(muat) {
  useEffect(() => useKabarStore.subscribe((kini, lama) => {
    const kabar = lama.notifikasi && kini.notifikasi && kini.notifikasi[0]?.id !== lama.notifikasi[0]?.id;
    if (kabar || kini.tikData !== lama.tikData) muat();
  }), [muat]);
}
