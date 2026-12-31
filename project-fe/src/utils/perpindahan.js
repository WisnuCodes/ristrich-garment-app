import { flushSync } from 'react-dom';

/** Menjalankan `ubah` sambil memindahkan elemen `asal` ke elemen `tujuan` (selektor). Tanpa pasangannya, `ubah` langsung berjalan. */
export function pindahkan(nama, asal, tujuan, ubah) {
  const awal = document.querySelector(asal);
  if (!awal || !document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return ubah();
  let akhir;
  awal.style.viewTransitionName = nama;
  const pindah = document.startViewTransition(() => {
    flushSync(ubah);
    awal.style.viewTransitionName = '';
    akhir = document.querySelector(tujuan);
    if (akhir) akhir.style.viewTransitionName = nama;
  });
  const bersihkan = () => { if (akhir) akhir.style.viewTransitionName = ''; };
  return pindah.finished.then(bersihkan, bersihkan);
}
