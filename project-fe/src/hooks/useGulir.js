import { useMediaQuery } from '@mui/material';

/** Apakah adegan yang digerakkan scroll boleh dipasang. Kalau tidak, halamannya memakai susunan biasa. */
export function useGulir(syarat = '(min-height: 35rem)') {
  return useMediaQuery(`(prefers-reduced-motion: no-preference) and ${syarat}`, { noSsr: true })
    && CSS.supports('animation-timeline: view()');
}
