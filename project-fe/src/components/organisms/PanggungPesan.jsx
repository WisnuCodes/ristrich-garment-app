import { useEffect, useState } from 'react';
import { jenisProduk } from '../atoms/ikon';
import Busana, { Ukuran } from '../molecules/Busana';
import { BajuCelup, LantaiKain } from '../molecules/PanggungBaju';
import RincianHarga from '../molecules/RincianHarga';
import RupiahBergerak from '../atoms/RupiahBergerak';
import './pesan.css';

/**
 * Baju pesanan tergantung di sebelah formulir, `children` adalah bilah di bawahnya.
 * Sebelum pakaian dipilih panggungnya tertutup kertas pola bergambar `intip`, lalu kertasnya ditarik ke samping.
 * Di HP panggungnya tersembunyi: `tampil` menaruhnya di atas halaman, `buka` menaikkannya dari bilah bawah.
 */
export default function PanggungPesan({ kategori, warna, bahan, bordir = [], sablon = [], tambahan = [], estimasi, intip, onTitik, tampil, buka, onTutup, children }) {
  const adaDiBelakang = bordir.includes('punggung') || sablon.includes('belakang');
  const [belakang, setBelakang] = useState(adaDiBelakang);
  useEffect(() => setBelakang(adaDiBelakang), [adaDiBelakang]);
  const jenis = jenisProduk(kategori);
  const sketsa = intip || 'kemeja';

  useEffect(() => {
    if (!buka) return undefined;
    const tekan = (e) => e.key === 'Escape' && onTutup();
    window.addEventListener('keydown', tekan);
    return () => window.removeEventListener('keydown', tekan);
  }, [buka, onTutup]);

  return (
    <aside aria-label="Gambaran pesanan" className="pesan-kanan rinci" data-tampil={tampil || undefined} data-buka={buka || undefined}>
      {buka && <button type="button" aria-label="Tutup gambar baju" onClick={onTutup} className="pesan-tirai" />}
      <div id="panggung-pesan" className="spek-panggung">
        <LantaiKain bahan={bahan || ''} dua={/ kombinasi /.test(warna)} />
        <div key={jenis} className="rinci-gantung"><div key={String(belakang)} className="spek-balik">
          {jenis ? (
            <BajuCelup {...{ jenis, kategori, warna, belakang, bordir, sablon, tambahan, onTitik }} />
          ) : (
            <Busana gantungan viewBox="20 -12 360 412" preserveAspectRatio="xMidYMin meet" className="spek-baju mx-auto h-full w-full" />
          )}
        </div></div>
        {bahan && <p key={bahan} className="spek-bahan">{bahan}</p>}
        {estimasi && (
          <section aria-labelledby="pesan-rincian" data-ayun={estimasi.rincian.length % 2} className="spek-label">
            <div className="rinci-tag">
              <h2 id="pesan-rincian" className="font-display text-lg font-bold">Rincian per pcs</h2>
              <RincianHarga baris={estimasi.rincian} />
              {estimasi.rincian.length > 1 && <p className="rinci-total tabular-nums"><span>Jumlah</span><RupiahBergerak nilai={estimasi.hargaSatuan} /></p>}
            </div>
          </section>
        )}
        {jenis && onTitik && (
          <div role="group" aria-label="Tampilan baju" className="spek-sisi">
            {['Depan', 'Belakang'].map((sisi, i) => (
              <button key={sisi} type="button" aria-pressed={belakang === Boolean(i)} onClick={() => setBelakang(Boolean(i))}>{sisi}</button>
            ))}
          </div>
        )}
        <div aria-hidden="true" className="pesan-kertas" data-tarik={jenis || undefined}>
          <p>{sketsa[0].toUpperCase() + sketsa.slice(1)}, ukuran L</p>
          <Busana key={sketsa} jenis={sketsa} tahap={0} viewBox="0 -12 430 470"><Ukuran /></Busana>
        </div>
      </div>
      {children}
    </aside>
  );
}
