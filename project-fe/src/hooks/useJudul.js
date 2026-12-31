import { useEffect, useLayoutEffect } from 'react';
import { DESKRIPSI_SITUS, JUDUL, NAMA_SITUS } from '../constants/judul';

function pasang(judul, deskripsi) {
  document.title = `${judul} | ${NAMA_SITUS}`;
  document.querySelector('meta[name="description"]')?.setAttribute('content', deskripsi || DESKRIPSI_SITUS);
}

/** Judul dari data yang baru dimuat, misalnya nama produk. */
export function useJudul(judul, deskripsi) {
  useEffect(() => {
    if (judul) pasang(judul, deskripsi);
  }, [judul, deskripsi]);
}

/** Judul dari alamat. Dipasang lebih dulu daripada useEffect, jadi judul dari useJudul tidak tertimpa. */
export function useJudulRute(pathname) {
  useLayoutEffect(() => {
    const [judul, deskripsi] = JUDUL[pathname.replace(/(.)\/$/, '$1')] || ['Konveksi'];
    pasang(judul, deskripsi);
  }, [pathname]);
}
