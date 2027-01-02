import { useRef, useState } from 'react';
import Button from '../atoms/Button';
import Kata from '../atoms/Kata';
import { TepiJahit } from '../molecules/LabelJahit';
import Tenunan from '../molecules/Tenunan';

const CONTOH = 'RG-2026-8812';

/** Kolom resinya adalah label kain. Tepinya terjahit sebanyak huruf yang sudah diketik. */
export default function PembukaLacak({ onCari, children }) {
  const [resi, setResi] = useState('');
  const [pesan, setPesan] = useState('');
  const kolom = useRef(null);
  const isi = resi.trim();

  const kirim = (e) => {
    e.preventDefault();
    if (isi) return onCari(isi);
    setPesan('Masukkan nomor resi terlebih dahulu.');
    return kolom.current.focus();
  };

  return (
    <section aria-labelledby="lacak-judul" className="lacak-buka text-slate-950">
      <Tenunan anyaman="drill" warna="#f59e0b" className="lacak-kain" />
      <h1 id="lacak-judul" className="kata-muat font-display text-[clamp(2.25rem,10.5vw,3.5rem)] font-bold leading-[1.05] tracking-tight lg:text-[clamp(3rem,min(5.4vw,9.5svh),5.5rem)]"><Kata>Lacak pesanan konveksi</Kata></h1>
      <form role="search" onSubmit={kirim} className="lacak-label" style={{ '--jadi': Math.min(1, isi.length / CONTOH.length) }}>
        <TepiJahit />
        <label htmlFor="cari-resi" className="text-base font-semibold lg:text-lg">Nomor resi</label>
        <div className="lacak-isian">
          <input
            ref={kolom}
            id="cari-resi"
            type="text"
            value={resi}
            onChange={(e) => { setPesan(''); setResi(e.target.value.toUpperCase()); }}
            placeholder={CONTOH}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={!!pesan}
            aria-describedby={pesan ? 'cari-resi-galat' : undefined}
          />
          <Button type="submit" variant="primary" size="lg" className="tombol-maju">Lacak resi</Button>
        </div>
        {pesan && <p role="alert" id="cari-resi-galat" className="mt-2 text-base font-semibold text-rose-700">{pesan}</p>}
      </form>
      <div className="hero-rise flex flex-wrap items-center justify-between gap-x-12 gap-y-2 [--i:6]">
        <p className="max-w-2xl text-base font-medium leading-relaxed lg:text-lg">
          Masukkan nomor resi untuk melihat pesanan Anda sedang di tahap mana, dari verifikasi admin sampai siap diambil atau dikirim.
        </p>
        {children}
      </div>
    </section>
  );
}
