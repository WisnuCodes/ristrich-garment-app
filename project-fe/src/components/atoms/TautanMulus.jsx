import { Link, useNavigate } from 'react-router-dom';

const jeda = (ms) => new Promise((lanjut) => setTimeout(lanjut, ms));
const beriNama = (pasangan, ujung) => pasangan.forEach((p) => p[ujung]?.style.setProperty('view-transition-name', p.nama));
const hapusNama = (pasangan, ujung) => pasangan.forEach((p) => p[ujung]?.style.removeProperty('view-transition-name'));

/** Menunggu elemen utama halaman tujuan, paling lama setengah detik. Animasi bingkai berhenti selama transisi, jadi memakai jeda. */
async function tungguTujuan(selektor) {
  for (let i = 0; i < 25; i += 1) {
    const elemen = document.querySelector(selektor);
    if (elemen) {
      await Promise.race([elemen.querySelector('img')?.decode().catch(() => {}), jeda(elemen.querySelector('img') ? 250 : 0)]);
      return;
    }
    await jeda(20);
  }
}

/**
 * Tautan yang elemennya berpindah ke halaman tujuan.
 * `pasangan(tautan)` mengembalikan daftar { nama, asal, tujuan }: elemen di halaman ini dan selektor pasangannya. Yang pertama ditunggu.
 */
export default function TautanMulus({ to, state, pasangan, ...props }) {
  const navigate = useNavigate();

  const buka = (e) => {
    const daftar = pasangan(e.currentTarget).filter((p) => p.asal);
    if (
      !daftar.length || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ||
      !document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return;

    e.preventDefault();
    beriNama(daftar, 'asal');
    const transisi = document.startViewTransition(async () => {
      hapusNama(daftar, 'asal');
      navigate(to, { state });
      await tungguTujuan(daftar[0].tujuan);
      window.scrollTo(0, 0);
      daftar.forEach((p) => { p.akhir = document.querySelector(p.tujuan); });
      beriNama(daftar, 'akhir');
    });
    transisi.ready.catch(() => {});
    transisi.finished.finally(() => hapusNama(daftar, 'akhir'));
  };

  return <Link to={to} state={state} onClick={buka} {...props} />;
}
