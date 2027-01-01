import { useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '@mui/material';
import Kancing from '../atoms/Kancing';
import Kata from '../atoms/Kata';
import { Bordir, Jahit, Muatan, Obras, Potong, Rebah, Ruangan, Sablon, Setrika, Taruh, iso } from '../molecules/MesinWorkshop';

const SABUK = { atas: 405, bawah: 865, kanan: 1500 };
const BIDANG = { x: -830, y: -185, lebar: 2220, tinggi: 1485 };
const TITIK_SABUK = [[-10, SABUK.atas], [SABUK.kanan, SABUK.atas], [SABUK.kanan, SABUK.bawah], [-10, SABUK.bawah]];
const JALUR_SABUK = `M${TITIK_SABUK.map(([x, y]) => iso(x, y, 10).join(' ')).join('L')}`;
/** Tiap meja didatangi setiap 15% gulungan, mulai dari 11%. Angkanya sama dengan keyframes denah-kamera. */
const TIBA = 0.11;
const JARAK = 0.15;
const AKHIR = 0.945;

const STASIUN = [
  { nama: 'Potong kain', jumlah: 3, satuan: 'mesin', mesin: 'End-cutter dan vertical knife, Taiwan', isi: 'Memotong tumpukan kain setebal 15 cm sekaligus, mengikuti pola CAD.', Gambar: Potong },
  { nama: 'Bordir komputer', jumlah: 2, satuan: 'mesin', mesin: 'Tajima 12 kepala, Jepang', isi: 'Dua belas logo dijahit bersamaan di tiap mesin, sampai 1.000 jahitan per menit.', Gambar: Bordir },
  { nama: 'Sablon', jumlah: 12, satuan: 'meja', mesin: 'Meja rel dan oven curing', isi: 'Tinta plastisol, discharge, dan rubber. Hasilnya dipanaskan di oven supaya tidak retak.', Gambar: Sablon },
  { nama: 'Jahit', jumlah: 24, satuan: 'mesin', mesin: 'Juki DDL-8700, Jepang', isi: 'Jahitan lurus dan rapat untuk katun, drill, sampai twill tebal.', Gambar: Jahit },
  { nama: 'Obras', jumlah: 8, satuan: 'mesin', mesin: 'Pegasus 5 benang, Jepang', isi: 'Mengunci tepi kain di bagian dalam baju supaya tidak terurai.', Gambar: Obras },
  { nama: 'Setrika uap', jumlah: 4, satuan: 'stasiun', mesin: 'Steam station dan boiler, Korea', isi: 'Baju disetrika dengan suhu uap terukur, lalu masuk pengemasan.', Gambar: Setrika },
].map((s, i) => ({ ...s, x: 50 + (i < 3 ? i : 5 - i) * 470, y: i < 3 ? 40 : 500 }));

const KAMERA = Object.fromEntries(STASIUN.flatMap(({ x, y }, i) => {
  const [a, b] = iso(x + 220, y + 205, 24);
  return [[`--x${i}`, (a - BIDANG.x) / BIDANG.lebar], [`--y${i}`, (b - BIDANG.y) / BIDANG.lebar]];
}));

/* Elemen tetap di luar komponen: React melewatinya saat langkah berganti, jadi dua ribuan bentuknya tidak dihitung ulang. */
const RUANGAN = <Ruangan sabuk={SABUK} />;
const MESIN = STASIUN.map(({ Gambar }) => <Gambar />);
const KOTAK = `${BIDANG.x} ${BIDANG.y} ${BIDANG.lebar} ${BIDANG.tinggi}`;

/** Workshop berisi semua mesin sesuai jumlahnya. Scroll membawa kain dan kamera dari satu meja ke meja berikutnya. */
export default function DenahWorkshop() {
  const bagian = useRef(null);
  const gulir = useMediaQuery('(prefers-reduced-motion: no-preference) and (min-height: 560px)', { noSsr: true })
    && CSS.supports('animation-timeline: view()');
  const [langkah, setLangkah] = useState(-1);
  const [jeda, setJeda] = useState(false);

  useEffect(() => {
    if (!gulir) return undefined;
    const el = bagian.current;
    let tiba;
    const hitung = () => {
      /* Mesin baru menyala setelah scroll berhenti. Menggerakkan kamera dan mesin sekaligus berat di komputer pelan. */
      delete el.dataset.tiba;
      clearTimeout(tiba);
      tiba = setTimeout(() => { el.dataset.tiba = ''; }, 200);
      const { top, height } = el.getBoundingClientRect();
      const maju = -top / (height - window.innerHeight);
      if (maju < 0.05) setLangkah(-1);
      else if (maju > AKHIR) setLangkah(STASIUN.length);
      else setLangkah(Math.min(STASIUN.length - 1, Math.max(0, Math.round((maju - TIBA - 0.04) / JARAK))));
    };
    hitung();
    window.addEventListener('scroll', hitung, { passive: true });
    window.addEventListener('resize', hitung);
    return () => {
      clearTimeout(tiba);
      window.removeEventListener('scroll', hitung);
      window.removeEventListener('resize', hitung);
    };
  }, [gulir]);

  const ke = (i) => {
    const { top, height } = bagian.current.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + top + (height - window.innerHeight) * (TIBA + 0.04 + i * JARAK), behavior: 'smooth' });
  };

  const terpilih = Math.min(STASIUN.length - 1, Math.max(0, langkah));
  const utuh = langkah < 0 || langkah === STASIUN.length;

  return (
    <section ref={bagian} id="workshop" aria-labelledby="workshop-judul" data-gulir={gulir || undefined} data-jeda={jeda} className="denah">
      <div className="denah-panggung">
        <div className="denah-teks">
          <h2 id="workshop-judul" className="kata-gulir font-display text-3xl font-bold leading-[1.1] tracking-tight lg:text-[2.5rem]"><Kata>Ikuti kainnya dari meja ke meja</Kata></h2>
          <ol className="denah-daftar">
            {STASIUN.map(({ nama, jumlah, satuan, mesin, isi }, i) => {
              const kepala = (
                <>
                  <Kancing terpasang={!gulir || i <= langkah} />
                  <span className="denah-nama">{nama}</span>
                </>
              );
              return (
                <li key={nama} data-pilih={!gulir || i === terpilih || undefined} data-lewat={i < langkah || undefined}>
                  <h3 className="denah-kepala">
                    {gulir ? <button type="button" onClick={() => ke(i)} aria-current={i === terpilih ? 'step' : undefined}>{kepala}</button> : <span>{kepala}</span>}
                  </h3>
                  <div className="denah-isi">
                    <div>
                      <p className="flex items-baseline gap-2.5">
                        <span className="denah-angka font-display font-bold tabular-nums">{jumlah}</span>
                        <span className="text-lg font-semibold">{satuan}<span className="denah-nama-kecil"> {nama.toLowerCase()}</span></span>
                      </p>
                      <p className="mt-1.5 max-w-sm text-base leading-relaxed">{isi}</p>
                      <p className="mt-1.5 text-base font-semibold text-amber-300">{mesin}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="denah-jendela">
          <div className="denah-lantai" style={KAMERA}>
            <svg viewBox={KOTAK} role="img" aria-label="Gambar tiga dimensi workshop: enam kelompok mesin dihubungkan satu ban berjalan" data-utuh={utuh || undefined} className="block h-auto w-full">
              {RUANGAN}
              {STASIUN.map(({ nama, x, y }, i) => (
                <Taruh key={nama} x={x} y={y} className="denah-stasiun" data-kini={i === langkah || undefined} data-lewat={!gulir || i <= langkah || undefined}>
                  <Rebah x={4} y={318}><text className="denah-tanda">{nama}</text></Rebah>
                  {MESIN[i]}
                </Taruh>
              ))}
            </svg>
            {/* Yang bergerak mengikuti scroll ada di lapisan sendiri, supaya ruangan dan mesinnya tidak ikut dilukis ulang. */}
            <svg viewBox={KOTAK} aria-hidden="true" className="denah-lapis">
              <defs>
                <mask id="denah-jejak" maskUnits="userSpaceOnUse" x={BIDANG.x} y={BIDANG.y} width={BIDANG.lebar} height={BIDANG.tinggi}><path className="denah-tempuh" pathLength="1" d={JALUR_SABUK} /></mask>
              </defs>
              <path className="denah-jahitan" mask="url(#denah-jejak)" d={JALUR_SABUK} />
              <g className="denah-kereta"><Muatan tahap={gulir ? Math.max(0, langkah) : STASIUN.length} /></g>
            </svg>
          </div>
          {gulir && (
            <button type="button" onClick={() => setJeda(!jeda)} aria-label={jeda ? 'Putar animasi mesin' : 'Jeda animasi mesin'} className="absolute right-4 top-4 min-h-11 min-w-11 rounded-lg bg-white px-3 text-sm font-semibold text-slate-950 hover:bg-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400">
              {jeda ? 'Putar' : 'Jeda'}
            </button>
          )}
        </div>
      </div>
      <p className="denah-catatan">Jumlah mesin sesuai gambar. Letaknya disederhanakan.</p>
    </section>
  );
}
