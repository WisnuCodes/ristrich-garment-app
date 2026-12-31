import { IkonCek, IkonJarum } from '../atoms/ikon';

/** Satu langkah formulir pesanan. Benang dari nomornya terjahit ke langkah berikutnya begitu `lengkap`. */
export default function BagianPesan({ id, nomor, judul, keterangan, lengkap, salah, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-judul`} className="pesan-bagian" data-lengkap={lengkap || undefined} data-salah={salah || undefined}>
      <div aria-hidden="true" className="pesan-rel">
        <span className="pesan-benang" />
        {lengkap && <IkonJarum className="pesan-jarum" />}
        <span className="pesan-nomor">{lengkap ? <IkonCek className="tombol-cek" /> : nomor}</span>
      </div>
      <div className="pesan-kepala muncul">
        <h2 id={`${id}-judul`} className="font-display text-2xl font-bold leading-tight tracking-tight text-slate-950">{judul}</h2>
        {keterangan && <p className="mt-1 max-w-prose text-[15px] leading-6 text-slate-700">{keterangan}</p>}
      </div>
      <div className="pesan-konten muncul">{children}</div>
    </section>
  );
}
