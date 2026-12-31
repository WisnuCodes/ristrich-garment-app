import { useLayoutEffect } from 'react';
import { useNavigationType } from 'react-router-dom';

const posisi = {};

/** Browser memulihkan gulir sebelum daftar termuat, jadi posisi saat tautan dibuka disimpan sendiri. Panggil hasilnya di onClickCapture. */
export function useIngatGulir(halaman, siap) {
  const tombolKembali = useNavigationType() === 'POP';

  useLayoutEffect(() => {
    if (!siap) return;
    if (tombolKembali && posisi[halaman]) window.scrollTo({ top: posisi[halaman], behavior: 'instant' });
    delete posisi[halaman];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siap]);

  return () => { posisi[halaman] = window.scrollY; };
}
