import { useId, useState } from 'react';
import Kata from '../atoms/Kata';
import { gayaKain } from '../molecules/AdeganLacak';
import Tenunan from '../molecules/Tenunan';

const KAIN = [
  {
    nama: 'Nagata Drill Japan', anyaman: 'drill', warna: '#C2A878',
    komposisi: '80% katun, 20% polyester',
    karakter: 'Tebal, permukaan halus, warna tidak cepat pudar setelah sering dicuci.',
    cocok: 'kemeja PDH dan PDL dinas',
  },
  {
    nama: 'Taipan Tropical', anyaman: 'polos', warna: '#1F2A44',
    komposisi: 'Terylene dan katun',
    karakter: 'Ringan dan jatuh, sirkulasi udaranya baik untuk cuaca panas.',
    cocok: 'seragam kantor, perbankan, dan BUMN',
  },
  {
    nama: 'Lacoste Pique CVC 24s', anyaman: 'pique', warna: '#6B1E2A',
    komposisi: 'Katun dan polyester, rajut pique',
    karakter: 'Anyaman sarang lebah, menyerap keringat, kerah tidak gampang melar.',
    cocok: 'polo kantor dan acara resmi',
  },
  {
    nama: 'Ribstop Tornado', anyaman: 'ribstop', warna: '#F2661B',
    komposisi: 'Anyaman kotak tahan robek',
    karakter: 'Sobekan kecil tidak merambat, kuat untuk kerja lapangan.',
    cocok: 'wearpack, rompi, dan seragam tambang',
  },
  {
    nama: 'Cotton Combed 24s / 30s', anyaman: 'rajut', warna: '#B8BCC2',
    komposisi: '100% katun',
    karakter: 'Lembut di kulit, permukaannya rata sehingga sablon menempel rapi.',
    cocok: 'kaos panitia, komunitas, dan merchandise',
  },
];

/** Meja kain selebar layar. Kain yang dipilih digelar dari gulungannya di atas kain sebelumnya. */
export default function MejaKain() {
  const id = useId();
  const [pilih, setPilih] = useState({ kini: 0, lalu: null });
  const kain = KAIN[pilih.kini];

  return (
    <section aria-labelledby={`${id}-judul`} className="meja">
      <div aria-hidden="true" className="meja-alas">
        {pilih.lalu !== null && <Tenunan anyaman={KAIN[pilih.lalu].anyaman} warna={KAIN[pilih.lalu].warna} className="meja-tenun" />}
        <div key={pilih.kini} data-gelar={pilih.lalu !== null || undefined} className="meja-gulung" style={gayaKain(kain.warna)}>
          <div className="meja-lembar"><Tenunan anyaman={kain.anyaman} warna={kain.warna} className="meja-tenun" /></div>
          <span className="meja-rol"><Tenunan anyaman={kain.anyaman} warna={kain.warna} className="h-full w-full" /></span>
        </div>
      </div>

      <div className="meja-isi mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="meja-daftar">
          <h2 id={`${id}-judul`} className="kata-gulir font-display text-3xl font-bold leading-[1.1] tracking-tight lg:text-[2.75rem]"><Kata>Bahan yang paling sering dipilih</Kata></h2>
          <p className="mt-3 text-base leading-relaxed text-slate-800">
            Pilih satu untuk melihat anyamannya dari dekat. Sampel kainnya juga bisa dilihat langsung di workshop.
          </p>
          <fieldset className="mt-5">
            <legend className="sr-only">Pilih bahan</legend>
            {KAIN.map((k, i) => (
              <label key={k.nama} className="meja-baris">
                <input type="radio" name={`${id}-kain`} className="sr-only" checked={i === pilih.kini} onChange={() => setPilih({ kini: i, lalu: pilih.kini })} />
                <Tenunan anyaman={k.anyaman} warna={k.warna} className="h-10 w-10 shrink-0 rounded-md" />
                <span className="min-w-0">
                  <span className="block font-semibold leading-snug">{k.nama}</span>
                  <span className="meja-komposisi block text-sm">{k.komposisi}</span>
                </span>
              </label>
            ))}
          </fieldset>
        </div>

        <div aria-live="polite" className="meja-label">
          <div key={pilih.kini} className="meja-ganti">
            <p className="font-display text-xl font-bold leading-snug tracking-tight lg:text-2xl">{kain.karakter}</p>
            <p className="mt-3 text-base leading-relaxed text-slate-200">Cocok untuk {kain.cocok}.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
