import { useState } from 'react';
import { BajuBertitik } from './PratinjauBaju';
import Tenunan, { anyamanKain } from './Tenunan';
import '../organisms/rinci.css';

/** Nilai sebelum yang sekarang, untuk digambar di bawah yang baru selama pergantiannya. */
export function useSebelumnya(nilai) {
  const [catatan, setCatatan] = useState({ nilai, lama: null });
  if (catatan.nilai !== nilai) setCatatan({ nilai, lama: catatan.nilai });
  return [catatan.lama, (e) => e.target === e.currentTarget && setCatatan((c) => ({ ...c, lama: null }))];
}

/** Lantai panggung dari kain pesanannya. Kain baru digelar di atas yang lama; `dua` menambah pita warna kombinasi. */
export function LantaiKain({ bahan, dua, ...props }) {
  const [lama, selesai] = useSebelumnya(bahan);
  return (
    <div aria-hidden="true" className="spek-lantai" {...props}>
      {lama && <Tenunan anyaman={anyamanKain(lama)} warna="var(--kain)" className="rinci-dasar" />}
      <div key={bahan} className="rinci-gelar" data-ganti={lama || undefined} onAnimationEnd={selesai}><Tenunan anyaman={anyamanKain(bahan)} warna="var(--kain)" className="h-full w-full" /></div>
      {lama && <span key={`rol-${bahan}`} className="rinci-rol" />}
      {dua && <span className="rinci-dua" />}
    </div>
  );
}

/** Baju tergantung yang tercelup dari bawah setiap kali `warna` berganti. */
export function BajuCelup({ warna, ...baju }) {
  const [lama, selesai] = useSebelumnya(warna);
  const isi = { ...baju, gantungan: true, viewBox: '20 -12 360 412', preserveAspectRatio: 'xMidYMin meet', className: 'spek-baju rinci-dasar' };
  return (
    <>
      {lama && <BajuBertitik {...isi} warna={lama} label={undefined} />}
      <div key={warna} className="rinci-celup" data-ganti={lama || undefined} onAnimationEnd={selesai}>
        <BajuBertitik {...isi} warna={warna} />
      </div>
    </>
  );
}
