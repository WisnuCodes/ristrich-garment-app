import Kata from '../atoms/Kata';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { IkonJarum } from '../atoms/ikon';
import { gayaKain } from '../molecules/AdeganLacak';
import Busana, { Ukuran } from '../molecules/Busana';
import Tenunan from '../molecules/Tenunan';

const TAHAP = [
  {
    judul: 'Konsultasi dan sampel',
    isi: 'Gramasi kain dan ukuran ditentukan bersama. Pesanan 100 pcs ke atas dibuatkan 1 pcs sampel fisik gratis untuk disetujui dulu.',
    alat: 'Kain Nagata, Taipan, Lacoste',
  },
  {
    judul: 'Pola dan potong',
    isi: 'Pola digambar di komputer supaya bentangan kain hemat, lalu kain dipotong bertumpuk dengan pisau elektrik.',
    alat: 'CAD Optitex, toleransi ±0,5 cm',
  },
  {
    judul: 'Bordir dan sablon',
    isi: 'Logo dibordir di potongan kain yang masih rata, serentak di 12 kepala mesin, jadi kerapatan benangnya sama di setiap potong.',
    alat: 'Tajima 12 kepala, 1.000 tusukan per menit',
  },
  {
    judul: 'Jahit dan rakit',
    isi: 'Lengan, badan, dan kerah disatukan. Tepi kain diobras 5 benang, dan titik yang sering tertarik dikunci dengan bartack.',
    alat: 'Juki DDL-9000 dan obras 5 benang',
  },
  {
    judul: 'Periksa dan kemas',
    isi: 'Ukuran dan jahitan diperiksa di 5 titik, sisa benang dibersihkan, lalu pakaian disetrika uap dan dilipat per ukuran.',
    alat: 'Setrika uap Stirovap',
  },
];

/** Pakaian pilihan pengunjung dirakit di panggung yang diam, mengikuti tahap yang sedang dibaca. */
export default function Perakitan({ jenis, warna }) {
  const daftar = useRef(null);
  const [tahap, setTahap] = useState(0);

  useEffect(() => {
    // Garis baca di 62% layar: di HP, bagian atas layar tertutup panggung.
    const pengamat = new IntersectionObserver(
      (isi) => isi.forEach((e) => e.isIntersecting && setTahap(Number(e.target.dataset.urutan))),
      { rootMargin: '-62% 0px -38% 0px' },
    );
    [...daftar.current.children].forEach((li) => pengamat.observe(li));
    return () => pengamat.disconnect();
  }, []);

  return (
    <section aria-labelledby="produksi-title" className="rakit bg-white text-slate-950">
      <div className="rakit-judul pb-8 pt-20 lg:pb-0 lg:pt-28">
        <h2 id="produksi-title" className="kata-gulir font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]">
          <Kata>Lima tahap sampai siap kirim</Kata>
        </h2>
        <p className="muncul mt-4 max-w-md text-base leading-relaxed text-slate-700 lg:text-lg">
          Semua dikerjakan di satu workshop di Cimahi, dan tiap tahapnya bisa Anda pantau lewat nomor resi. Baju di gambar mengikuti pilihan Anda.
        </p>
      </div>
      <div className="rakit-meja baju-panggung" style={gayaKain(warna)}>
        <div aria-hidden="true" className="rakit-kain" data-gelar={tahap === 1 || tahap === 2 || undefined}>
          <Tenunan anyaman="drill" warna="color-mix(in oklab, var(--kain) 62%, #dde3ea)" className="h-full w-full" />
        </div>
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="rakit-sisi"><path d="M100 0 0 100" /></svg>
        <Busana jenis={jenis} warna={warna} tahap={tahap} viewBox="-12 -16 424 466" className="relative mx-auto h-full w-full">
          <Ukuran />
          <g className="busana-label">
            <path d="M238 62C264 84 294 92 320 104" fill="none" stroke="#0f172a" strokeWidth="1.6" />
            <path d="M320 98 358 120V186H282V120Z" fill="#f8fafc" />
            <circle cx="320" cy="114" r="4" fill="#0f172a" />
            <path d="M306 138 316 148 335 128" fill="none" stroke="#047857" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
            <text x="320" y="173" textAnchor="middle">Lolos QC</text>
          </g>
        </Busana>
      </div>
      <ol ref={daftar} className="rakit-daftar">
        {TAHAP.map(({ judul, isi, alat }, i) => (
          <li key={judul} data-urutan={i} data-lewat={tahap > i || undefined} data-kini={tahap === i || undefined}
            className="rakit-tahap relative flex min-h-[44svh] flex-col justify-center py-8 pl-10 lg:min-h-[74svh] lg:pl-14">
            <span aria-hidden="true" className="rakit-jalur" />
            <span aria-hidden="true" className="rakit-benang" />
            {tahap === i && <IkonJarum className="rakit-jarum absolute text-slate-950" />}
            <h3 className="font-display text-2xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]">{judul}</h3>
            <p className="mt-3 max-w-md text-base leading-relaxed lg:text-lg">{isi}</p>
            <p className="mt-3 text-sm font-semibold lg:text-base">{alat}</p>
            {i === TAHAP.length - 1 && (
              <Link to="/lacak" className="mt-3 inline-flex min-h-11 items-center self-start text-base font-semibold underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-950">
                Cek status resi
              </Link>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
