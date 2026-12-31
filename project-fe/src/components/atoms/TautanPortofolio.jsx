import { Link, useNavigate } from 'react-router-dom';

const NAMA = 'foto-portofolio';
const jeda = (ms) => new Promise((lanjut) => setTimeout(lanjut, ms));
const namai = (elemen, nama) => elemen?.style.setProperty('view-transition-name', nama);

/** Menunggu foto halaman detail, paling lama setengah detik. Animasi bingkai berhenti selama transisi, jadi memakai jeda. */
async function fotoTujuan(id) {
  for (let i = 0; i < 25; i += 1) {
    const foto = document.querySelector(`[data-foto-utama="${id}"]`);
    if (foto) {
      await Promise.race([foto.querySelector('img').decode().catch(() => {}), jeda(250)]);
      return foto;
    }
    await jeda(20);
  }
  return null;
}

/** Tautan ke detail portofolio. Foto di elemen `data-kartu-foto` terdekat membesar menjadi foto halaman detail. */
export default function TautanPortofolio({ item, ...props }) {
  const navigate = useNavigate();
  const tujuan = `/portofolio/${item.id}`;
  const state = { portofolio: item };

  const buka = (e) => {
    const foto = e.currentTarget.closest('[data-kartu-foto]')?.querySelector('img');
    if (
      !foto || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey ||
      !document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) return;

    e.preventDefault();
    let besar;
    namai(foto, NAMA);
    const transisi = document.startViewTransition(async () => {
      namai(foto, '');
      navigate(tujuan, { state });
      besar = await fotoTujuan(item.id);
      window.scrollTo(0, 0);
      namai(besar, NAMA);
    });
    transisi.ready.catch(() => {});
    transisi.finished.finally(() => namai(besar, ''));
  };

  return <Link to={tujuan} state={state} onClick={buka} {...props} />;
}
