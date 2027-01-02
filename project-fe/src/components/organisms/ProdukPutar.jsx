import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMediaQuery } from '@mui/material';
import Button from '../atoms/Button';
import RupiahBergerak from '../atoms/RupiahBergerak';
import { gayaKain } from '../molecules/AdeganLacak';
import { WARNA_JENIS } from '../molecules/Busana';
import GambarLetak from '../molecules/GambarLetak';
import Pilihan from '../molecules/Pilihan';
import { BORDIR_POSISI, FABRIC_COLORS, WARNA_POPULER, formatRupiah, hitungEstimasi, tautanPesan } from '../../constants/orderOptions';
import { BINGKAI, buatPelukis } from '../../utils/lukisPutar';
import './produkputar.css';

/** Sudut yang memperlihatkan tiap letak bordir, dan babak tempat pilihannya ditawarkan. */
const SUDUT = { dada_kiri: 25, dada_kanan: -25, lengan_kiri: 70, lengan_kanan: -70, punggung: 180 };
const BABAK = [
  { judul: 'Logo di dada', letak: ['dada_kiri', 'dada_kanan'] },
  { judul: 'Logo di lengan', letak: ['lengan_kiri', 'lengan_kanan'] },
  { judul: 'Nama tim di punggung', letak: ['punggung'] },
];
// Guliran ke sudut: berhenti sebentar di depan, samping, dan belakang. Nilai di luar 0–1 dipakai saat bagian ini masuk dan keluar layar.
const ALUR = [[-0.3, -70], [0, 0], [0.16, 0], [0.42, 80], [0.58, 80], [0.84, 180], [1, 180], [1.3, 250]];
const BATAS = [0.29, 0.71];
/** Jenis yang sudah punya model 3D, dengan sebutan untuk pembaca layar. */
export const MODEL_3D = { kemeja: 'Kemeja lengan pendek', kaos: 'Kaos lengan pendek', polo: 'Polo lengan pendek', jaket: 'Jaket bertudung', rompi: 'Rompi dengan pita reflektif', jersey: 'Jersey lengan pendek' };
const sudutDari = (p) => {
  const i = Math.max(1, ALUR.findIndex(([x]) => p <= x));
  const [[a, b], [c, d]] = p > 1.3 ? ALUR.slice(-2) : ALUR.slice(i - 1, i + 1);
  return b + (d - b) * Math.min(1, Math.max(0, (p - a) / (c - a)));
};
const putaranTerdekat = (tujuan, dari) => tujuan + 360 * Math.round((dari - tujuan) / 360);

/** Produk 3D yang berputar mengikuti guliran atau geseran. Warna dan bordirnya memakai pilihan yang sama dengan bagian harga. */
export default function ProdukPutar({ item, jenis, pilihan, onUbah }) {
  const { bahan, warna, bordir, sablonJenis, sablonPosisi, tambahan } = pilihan;
  const menempel = useMediaQuery('(prefers-reduced-motion: no-preference) and (min-height: 35rem)', { noSsr: true });
  const [babak, setBabak] = useState(0);
  const [gagal, setGagal] = useState(false);
  const bagian = useRef(null);
  const kanvas = useRef(null);
  const pita = useRef(null);
  const geser = useRef(null);
  const mesin = useRef(null);
  const tampilan = useRef({ warna, bordir });
  tampilan.current = { warna, bordir };
  const minimal = item.minimal_order || 24;
  const babaknya = jenis === 'rompi' ? BABAK.filter((b) => b.letak[0] !== 'lengan_kiri') : BABAK;
  // Warna bawaan produknya selalu ikut, misalnya Abu Tua untuk jaket.
  const deretWarna = [...new Set([WARNA_JENIS[jenis], ...WARNA_POPULER])].slice(0, 8);
  const jumlahBabak = babaknya.length;
  const estimasi = hitungEstimasi({ produk: item, jenisBahan: bahan, bordir, jumlahEmblem: 0, sablonJenis, sablonPosisi, tambahan, totalPcs: minimal });

  useEffect(() => {
    const el = bagian.current;
    const tenang = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let kini = menempel ? -70 : 0;
    let tujuan = kini;
    let bingkai = 0;
    const lukis = buatPelukis(kanvas.current, jenis, { tenang, onSiap: () => jalan(), onGagal: () => setGagal(true) });

    const langkah = () => {
      const beda = tujuan - kini;
      kini = tenang || Math.abs(beda) < 0.05 ? tujuan : kini + beda * 0.14;
      const sibuk = lukis(kini, tampilan.current);
      pita.current?.style.setProperty('--sudut', kini);
      if (geser.current) geser.current.value = Math.round(((kini % 360) + 360) % 360);
      bingkai = kini !== tujuan || sibuk ? requestAnimationFrame(langkah) : 0;
    };
    const jalan = () => { bingkai ||= requestAnimationFrame(langkah); };
    const posisi = () => {
      const r = el.getBoundingClientRect();
      return -r.top / Math.max(1, r.height - window.innerHeight);
    };
    const gulir = () => {
      const p = posisi();
      if (p < -0.6 || p > 1.6) return;
      tujuan = sudutDari(p);
      // Setelah diputar tangan, kembali lewat jalan terpendek.
      kini = putaranTerdekat(kini, tujuan);
      setBabak(jumlahBabak === 2 ? Number(p >= 0.6) : p < BATAS[0] ? 0 : p < BATAS[1] ? 1 : 2);
      jalan();
    };
    mesin.current = {
      jalan,
      putar: (beda) => { tujuan += beda; jalan(); },
      ke: (sudut) => { tujuan = putaranTerdekat(sudut, kini); jalan(); },
    };

    const amati = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      lukis.muat();
      amati.disconnect();
    }, { rootMargin: '100% 0px' });
    amati.observe(el);
    if (menempel) {
      window.addEventListener('scroll', gulir, { passive: true });
      gulir();
    }
    jalan();
    return () => {
      cancelAnimationFrame(bingkai);
      amati.disconnect();
      lukis.tutup();
      window.removeEventListener('scroll', gulir);
      mesin.current = null;
    };
  }, [menempel, jenis, jumlahBabak]);

  useEffect(() => { mesin.current?.jalan(); }, [warna, bordir]);

  const seret = useRef(null);
  const pegang = {
    onPointerDown: (e) => { seret.current = e.clientX; e.currentTarget.setPointerCapture(e.pointerId); },
    onPointerMove: (e) => {
      if (seret.current === null) return;
      mesin.current?.putar((seret.current - e.clientX) * 0.5);
      seret.current = e.clientX;
    },
    onPointerUp: () => { seret.current = null; },
    onPointerCancel: () => { seret.current = null; },
  };

  const ubahBordir = (id) => {
    const pasang = !bordir.includes(id);
    onUbah({ bordir: pasang ? [...bordir, id] : bordir.filter((x) => x !== id) });
    if (pasang) mesin.current?.ke(SUDUT[id]);
  };

  if (gagal) return null;

  return (
    <section ref={bagian} id="putar" aria-labelledby="putar-judul" data-menempel={menempel || undefined} className="putar rinci baju-panggung text-slate-950" style={gayaKain(warna)}>
      <div className="putar-layar">
        <div className="putar-isi">
          <h2 id="putar-judul" className="text-balance font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]">Lihat dari semua sisi</h2>
          <p className="putar-ket mt-3 max-w-md text-pretty text-base leading-relaxed text-slate-800">
            {menempel ? 'Gulir atau geser untuk memutar.' : 'Geser untuk memutar.'} Bordir yang Anda pilih langsung terpasang dan dihitung.{tambahan.includes('lengan_panjang') && jenis !== 'jaket' && ' Model ini berlengan pendek.'}
          </p>

          <div className="putar-babak">
            {babaknya.map(({ judul, letak }, i) => (
              <fieldset key={judul} data-aktif={!menempel || i === babak || undefined}>
                <legend className="font-display text-xl font-bold tracking-tight">{judul}</legend>
                <div className="rinci-opsi mt-2">
                  {BORDIR_POSISI.filter((p) => letak.includes(p.id)).map((p) => (
                    <Pilihan key={p.id} checked={bordir.includes(p.id)} onChange={() => ubahBordir(p.id)} label={p.label} harga={`+${formatRupiah(p.harga)}`} awal={<GambarLetak id={p.id} />} />
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          <fieldset className="putar-warna">
            <legend className="text-base font-semibold">Warna <span className="font-normal">{warna}</span></legend>
            <div className="pilih-warna-banyak flex">
              {deretWarna.map((nama) => (
                <label key={nama} title={nama} className="pilih-warna">
                  <input type="radio" name="putar-warna" className="sr-only" checked={nama === warna} onChange={() => onUbah({ warna: nama })} aria-label={nama} />
                  <span style={{ backgroundColor: FABRIC_COLORS.find((c) => c.name === nama).hex }} />
                </label>
              ))}
            </div>
          </fieldset>

          {estimasi && (
            <div className="putar-harga">
              <p>
                <span className="block font-display text-2xl font-bold leading-tight tracking-tight tabular-nums lg:text-3xl"><RupiahBergerak nilai={estimasi.hargaSatuan} /></span>
                <span className="block text-balance text-sm tabular-nums text-slate-800">per pcs, untuk {minimal} pcs</span>
              </p>
              <Button as={Link} to={tautanPesan(item, pilihan)} variant="primary" size="lg">Pesan {item.nama_layanan.split(' ')[0].toLowerCase()}</Button>
            </div>
          )}
        </div>

        <div className="putar-peraga" {...pegang}>
          <canvas ref={kanvas} width="900" height="1000" role="img" aria-label={`${MODEL_3D[jenis]} warna ${warna}, bisa diputar`} />
          <div ref={pita} className="putar-pita">
            <input ref={geser} type="range" min="0" max={360 - 360 / BINGKAI} step={360 / BINGKAI} defaultValue="0" aria-label="Putar produk, dalam derajat" onChange={(e) => mesin.current?.ke(Number(e.target.value))} className="sr-only" />
            <div aria-hidden="true" className="putar-meter">
              {[-1, 0, 1].flatMap((n) => ['Depan', 'Kiri', 'Belakang', 'Kanan'].map((s, i) => <span key={s + n} style={{ '--di': n * 360 + i * 90 }}>{s}</span>))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
