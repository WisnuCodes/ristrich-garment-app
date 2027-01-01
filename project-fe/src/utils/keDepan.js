/** Jarak gulir tiap produk dalam tinggi layar, sama dengan angka 160 di CSS .rel. */
export const LANGKAH = 1.6;

/** Menggulir halaman ke produk nomor `urutan`, baik panelnya bergeser di panggung maupun tersusun ke bawah. */
export function kePeraga(panggung, urutan) {
  if (getComputedStyle(panggung).position === 'sticky') {
    window.scrollTo({ top: panggung.parentElement.getBoundingClientRect().top + window.scrollY + urutan * LANGKAH * window.innerHeight + 1, behavior: 'smooth' });
  } else panggung.children[urutan].scrollIntoView({ block: 'start', behavior: 'smooth' });
}

/** Di rel produk, panel yang lain ada di luar layar. Fokus Tab menggulir halaman sampai panelnya di tengah rel. */
export function geserRel(e) {
  const panggung = e.currentTarget;
  if (!e.target.matches(':focus-visible') || getComputedStyle(panggung).position !== 'sticky') return;
  const urutan = [...panggung.children].indexOf(e.target.closest('li'));
  const tujuan = panggung.parentElement.getBoundingClientRect().top + window.scrollY + urutan * LANGKAH * window.innerHeight;
  if (Math.abs(window.scrollY - tujuan) > window.innerHeight * 0.3) window.scrollTo({ top: tujuan + 1 });
}
