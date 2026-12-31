import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { IkonJarum } from '../atoms/ikon';
import Busana from '../molecules/Busana';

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
    <section aria-labelledby="produksi-title" className="bg-slate-950 text-white">
      <div className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8 lg:pt-28">
        <h2 id="produksi-title" className="muncul max-w-3xl font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]">
          Lima tahap sampai siap kirim
        </h2>
        <p className="muncul mt-4 max-w-xl text-base leading-relaxed text-slate-300">
          Semua dikerjakan di satu workshop di Cimahi, dan tiap tahapnya bisa Anda pantau lewat nomor resi.
        </p>
        <div className="mt-8 lg:mt-0 lg:grid lg:grid-cols-2 lg:gap-16">
          <div className="sticky top-16 z-10 -mx-4 h-[42svh] bg-slate-950 px-4 py-4 sm:-mx-6 lg:order-2 lg:mx-0 lg:h-[calc(100svh-4.5rem)] lg:py-12 xl:top-[72px]">
            <Busana jenis={jenis} warna={warna} tahap={tahap} viewBox="-12 -16 424 466" className="busana-gelap mx-auto h-full w-full">
              <g className="busana-ukuran" fill="none" stroke="#f59e0b" strokeWidth="1.6">
                <path d="M114 418H286M114 411V425M286 411V425M372 50V384M365 50H379M365 384H379" />
                <text x="200" y="440" textAnchor="middle">Lebar 54 cm</text>
                <text transform="translate(394 217) rotate(-90)" textAnchor="middle">Panjang 72 cm</text>
              </g>
              <g className="busana-label">
                <path d="M238 62C264 84 294 92 320 104" fill="none" stroke="#f8fafc" strokeWidth="1.6" />
                <path d="M320 98 358 120V186H282V120Z" fill="#f8fafc" />
                <circle cx="320" cy="114" r="4" fill="#0f172a" />
                <path d="M306 138 316 148 335 128" fill="none" stroke="#047857" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
                <text x="320" y="173" textAnchor="middle">Lolos QC</text>
              </g>
            </Busana>
          </div>
          <ol ref={daftar} className="lg:pb-12">
            {TAHAP.map(({ judul, isi, alat }, i) => (
              <li key={judul} data-urutan={i} data-lewat={tahap > i || undefined} data-kini={tahap === i || undefined}
                className="rakit-tahap relative flex min-h-[44svh] flex-col justify-center py-8 pl-10 lg:min-h-[62svh] lg:pl-14">
                <span aria-hidden="true" className="rakit-jalur" />
                <span aria-hidden="true" className="rakit-benang" />
                {tahap === i && <IkonJarum className="rakit-jarum absolute text-white" />}
                <h3 className="font-display text-2xl font-bold tracking-tight lg:text-4xl">{judul}</h3>
                <p className="mt-3 max-w-md text-base leading-relaxed text-slate-200 lg:text-lg">{isi}</p>
                <p className="mt-3 text-sm font-semibold text-amber-400">{alat}</p>
                {i === TAHAP.length - 1 && (
                  <Link to="/lacak" className="mt-3 inline-flex min-h-11 items-center self-start text-base font-semibold underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-white">
                    Cek status resi
                  </Link>
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
