import { useEffect, useRef, useState } from 'react';
import Kata from '../atoms/Kata';
import Busana from '../molecules/Busana';
import { IkonWhatsApp } from '../atoms/ikon';
import { waLink } from '../../constants/kontak';
import { useGulir } from '../../hooks/useGulir';

const LANGKAH = [
  { judul: 'PO atau SPK disepakati', isi: 'Jenis, jumlah per ukuran, harga, dan jadwal ditulis di surat perintah kerja, lalu ditandatangani kedua pihak.', dibayar: 0 },
  { judul: 'DP 50%', isi: 'Dibayar setelah PO atau SPK disepakati. Kuitansinya bisa diunduh dari halaman Pesanan Saya.', dibayar: 1 },
  { judul: 'Sampel disetujui', isi: 'Pesanan 100 pcs ke atas dibuatkan 1 pcs sampel lengkap dengan bordir dan sablonnya, untuk disetujui sebelum kain dipotong.', dibayar: 1 },
  { judul: 'Pelunasan 50%', isi: 'Dibayar setelah semua pakaian lolos QC dan siap dikirim. Kuitansi pelunasan terbit di halaman yang sama.', dibayar: 2 },
  { judul: 'Faktur pajak', isi: 'CV berbadan hukum dengan NIB dan NPWP. Kami menerbitkan faktur pajak PPN/PPh untuk melengkapi SPK dan kuitansi pengadaan.', dibayar: 2 },
];

function Baris({ label, children }) {
  return (
    <p className="flex justify-between gap-3 border-b border-slate-200 py-1.5">
      <span className="shrink-0 text-slate-600">{label}</span>
      <span className="text-right font-semibold">{children}</span>
    </p>
  );
}

const Cap = ({ children }) => <p className="berkas-cap">{children}</p>;

function Paraf({ nama, d }) {
  return (
    <div className="flex-1">
      <svg viewBox="0 0 90 36" className="h-9 w-full"><path className="berkas-paraf" d={d} pathLength="1" fill="none" stroke="#1e3a8a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
      <p className="border-t border-slate-400 pt-1 text-slate-600">{nama}</p>
    </div>
  );
}

/** Jarak scroll untuk satu langkah, dalam bagian tinggi layar. Sama dengan --langkah di index.css. */
const JARAK = 0.5;

/** Lima langkah pengadaan. Langkah yang dipilih menarik dokumennya keluar dari map. Di layar lebar, scroll yang memilih langkahnya. */
export default function BerkasPengadaan({ produk, jenis, warna }) {
  const [aktif, setAktif] = useState(0);
  const gulir = useGulir('(min-width: 1024px) and (min-height: 40rem)');
  const bagian = useRef(null);

  const mulai = () => bagian.current.getBoundingClientRect().top - parseFloat(getComputedStyle(bagian.current.firstElementChild).top);

  useEffect(() => {
    if (!gulir) return undefined;
    const ikuti = () => setAktif(Math.min(LANGKAH.length - 1, Math.max(0, Math.floor(-mulai() / (window.innerHeight * JARAK)))));
    ikuti();
    window.addEventListener('scroll', ikuti, { passive: true });
    window.addEventListener('resize', ikuti);
    return () => {
      window.removeEventListener('scroll', ikuti);
      window.removeEventListener('resize', ikuti);
    };
  }, [gulir]);

  const pilih = (i) => (gulir
    ? window.scrollBy({ top: mulai() + (i + 0.5) * window.innerHeight * JARAK, behavior: 'smooth' })
    : setAktif(i));
  const dibayar = LANGKAH[aktif].dibayar;
  const pakaian = produk?.nama_layanan || 'Seragam';

  const lembar = [
    ['Surat Perintah Kerja', <>
      <Baris label="Pemesan">Instansi Anda</Baris>
      <Baris label="Pekerjaan">{pakaian}</Baris>
      <Baris label="Pembayaran">50% + 50%</Baris>
      <div className="mt-2 flex gap-6 sm:mt-4">
        <Paraf nama="Pemesan" d="M8 26C16 4 24 4 22 20S34 30 38 14 46 10 48 22 62 26 82 12" />
        <Paraf nama="Penyedia" d="M10 28 22 6 30 26 40 10C46 6 52 14 42 18L56 28C64 22 70 20 82 22" />
      </div>
    </>],
    ['Kuitansi DP', <>
      <Baris label="Diterima dari">Instansi Anda</Baris>
      <Baris label="Untuk">{pakaian}</Baris>
      <Baris label="Jumlah">50% dari total</Baris>
      <Cap>DP diterima</Cap>
    </>],
    ['Sampel 1 pcs', <div className="relative">
      <Busana jenis={jenis} warna={warna} logo={['dada_kiri']} viewBox="20 20 360 400" className="mx-auto h-44 sm:h-52" />
      <div className="absolute bottom-0 right-0"><Cap>Disetujui</Cap></div>
    </div>],
    ['Kuitansi pelunasan', <>
      <Baris label="Diterima dari">Instansi Anda</Baris>
      <Baris label="Pemeriksaan">Lolos QC</Baris>
      <Baris label="Jumlah">50% sisanya</Baris>
      <Cap>Lunas</Cap>
    </>],
    ['Faktur Pajak', <>
      <Baris label="Penjual">CV Ristrich Garment</Baris>
      <Baris label="Pembeli">Instansi Anda</Baris>
      <Baris label="Barang">{pakaian}</Baris>
      <Baris label="Pajak">PPN/PPh</Baris>
    </>],
  ];

  return (
    <section ref={bagian} aria-labelledby="pengadaan-title" className="adaan bg-slate-950 text-white" data-gulir={gulir || undefined}>
      <div className="adaan-panggung">
        <h2 id="pengadaan-title" className="adaan-judul kata-gulir font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]"><Kata>Siap untuk pengadaan instansi</Kata></h2>
        <div className="adaan-langkah">
          <ol>
            {LANGKAH.map(({ judul, isi }, i) => (
              <li key={judul} data-lewat={i < aktif || undefined} data-kini={i === aktif || undefined} className="berkas-langkah relative pl-9 lg:pl-11">
                <h3>
                  <button type="button" aria-expanded={i === aktif} aria-controls={`berkas-${i}`} onClick={() => pilih(i)}
                    className="block min-h-12 w-full rounded-lg py-2.5 text-left font-display text-lg font-bold leading-snug tracking-tight focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 lg:text-xl">
                    {judul}
                  </button>
                </h3>
                <div id={`berkas-${i}`} className="berkas-isi">
                  <p className="max-w-md text-base leading-relaxed text-slate-200"><span className="block pb-5">{isi}</span></p>
                </div>
              </li>
            ))}
          </ol>
          <a href={waLink('Halo CV Ristrich Garment, saya ingin konsultasi pengadaan seragam untuk instansi')} target="_blank" rel="noopener noreferrer"
            className="tombol tombol-accent tombol-lg mt-6 gap-2">
            <IkonWhatsApp sx={{ fontSize: 20 }} aria-hidden="true" /> Konsultasi pengadaan
          </a>
        </div>

        <div aria-hidden="true" className="berkas">
          <div className="berkas-belakang" />
          {lembar.map(([judul, isi], i) => (
            <div key={judul} data-aktif={i === aktif || undefined} className="berkas-lembar" style={{ '--i': i - 2 }}>
              <div className="berkas-kertas">
                <div className="flex items-baseline justify-between gap-3 border-b-2 border-slate-950 pb-2">
                  <p className="whitespace-nowrap font-display text-base font-bold tracking-tight sm:text-lg">{judul}</p>
                  <p className="text-slate-600">Contoh</p>
                </div>
                <div className="pt-1.5">{isi}</div>
              </div>
            </div>
          ))}
          <div className="berkas-depan">
            {['DP', 'Pelunasan'].map((nama, i) => (
              <div key={nama} data-bayar={dibayar > i || undefined} className="berkas-bayar">
                <p className="text-sm font-semibold sm:text-base">{nama}</p>
                <p className="font-display text-5xl font-bold leading-none tracking-tight tabular-nums sm:text-7xl">50%</p>
                <p className="mt-2 text-sm font-semibold">{dibayar > i ? 'Sudah dibayar' : 'Belum dibayar'}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
