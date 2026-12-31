/** Panel bertumpuk bisa tertutup panel berikutnya saat isinya mendapat fokus Tab, jadi panelnya digulir ke depan dulu. */
export function keDepan(e) {
  const rel = e.currentTarget.closest('li');
  if (!e.target.matches(':focus-visible') || getComputedStyle(e.currentTarget).position !== 'sticky') return;
  const { top } = rel.getBoundingClientRect();
  if (top > 80 || top < window.innerHeight * -0.25) rel.scrollIntoView({ block: 'start' });
}

const LANGKAH = 1.6;

/** Di rel produk, panel yang lain ada di luar layar. Fokus Tab menggulir halaman sampai panelnya di tengah rel. */
export function geserRel(e) {
  const panggung = e.currentTarget;
  if (!e.target.matches(':focus-visible') || getComputedStyle(panggung).position !== 'sticky') return;
  const urutan = [...panggung.children].indexOf(e.target.closest('li'));
  const tujuan = panggung.parentElement.getBoundingClientRect().top + window.scrollY + urutan * LANGKAH * window.innerHeight;
  if (Math.abs(window.scrollY - tujuan) > window.innerHeight * 0.3) window.scrollTo({ top: tujuan + 1 });
}
