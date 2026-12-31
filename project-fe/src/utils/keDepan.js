/** Panel bertumpuk bisa tertutup panel berikutnya saat isinya mendapat fokus Tab, jadi panelnya digulir ke depan dulu. */
export function keDepan(e) {
  const rel = e.currentTarget.closest('li');
  if (!e.target.matches(':focus-visible') || getComputedStyle(e.currentTarget).position !== 'sticky') return;
  const { top } = rel.getBoundingClientRect();
  if (top > 80 || top < window.innerHeight * -0.25) rel.scrollIntoView({ block: 'start' });
}
