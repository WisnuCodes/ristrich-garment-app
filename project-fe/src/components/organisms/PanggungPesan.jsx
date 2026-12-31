import { useEffect, useState } from 'react';
import { jenisProduk } from '../atoms/ikon';
import Busana from '../molecules/Busana';
import { BajuBertitik } from '../molecules/PratinjauBaju';
import RincianHarga from '../molecules/RincianHarga';
import Tenunan, { anyamanKain } from '../molecules/Tenunan';

/** Baju pesanan tergantung di sebelah formulir. `tampil` memunculkannya juga di HP, `children` adalah bilah di bawahnya. */
export default function PanggungPesan({ kategori, warna, bahan, bordir = [], sablon = [], tambahan = [], estimasi, onTitik, tampil, children }) {
  const adaDiBelakang = bordir.includes('punggung') || sablon.includes('belakang');
  const [belakang, setBelakang] = useState(adaDiBelakang);
  useEffect(() => setBelakang(adaDiBelakang), [adaDiBelakang]);
  const jenis = jenisProduk(kategori);

  return (
    <aside aria-label="Gambaran pesanan" className="pesan-kanan" data-tampil={tampil || undefined}>
      <div className="spek-panggung">
        <div aria-hidden="true" className="spek-lantai">
          {bahan && <Tenunan key={bahan} anyaman={anyamanKain(bahan)} warna="var(--kain)" className="pesan-gelar h-full w-full" />}
        </div>
        <div key={`${jenis}${belakang}`} className="spek-balik">
          {jenis ? (
            <BajuBertitik {...{ jenis, kategori, warna, belakang, bordir, sablon, tambahan, onTitik }} gantungan
              viewBox="20 0 360 400" preserveAspectRatio="xMidYMin meet" className="spek-baju mx-auto h-full w-full" />
          ) : (
            <Busana gantungan viewBox="20 0 360 400" preserveAspectRatio="xMidYMin meet" className="spek-baju mx-auto h-full w-full" />
          )}
        </div>
        {bahan && <p key={bahan} className="spek-bahan">{bahan}</p>}
        {estimasi && (
          <section aria-labelledby="pesan-rincian" data-ayun={estimasi.rincian.length % 2} className="spek-label">
            <h2 id="pesan-rincian" className="font-display text-lg font-bold">Rincian per pcs</h2>
            <RincianHarga baris={estimasi.rincian} />
          </section>
        )}
        {jenis && onTitik && (
          <div role="group" aria-label="Tampilan baju" className="spek-sisi">
            {['Depan', 'Belakang'].map((sisi, i) => (
              <button key={sisi} type="button" aria-pressed={belakang === Boolean(i)} onClick={() => setBelakang(Boolean(i))}>{sisi}</button>
            ))}
          </div>
        )}
      </div>
      {children}
    </aside>
  );
}
