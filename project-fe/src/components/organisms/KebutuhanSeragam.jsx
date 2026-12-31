import { Link } from 'react-router-dom';
import { jenisProduk } from '../atoms/ikon';
import { formatRupiah } from '../../constants/orderOptions';

/* fokus: titik mendatar foto yang tetap terlihat saat panelnya sempit. */
const KEBUTUHAN = [
  { jenis: 'rompi', foto: 'lapangan', fokus: '72%', nama: 'Tim lapangan', isi: 'Rompi dan wearpack. Pita reflektor, furing, dan saku bisa ditambah.', alt: 'Tujuh pekerja berhelm dan berompi reflektor di lokasi konstruksi' },
  { jenis: 'kemeja', foto: 'dinas', fokus: '40%', nama: 'Dinas dan instansi', isi: 'Kemeja PDH dan PDL dengan bordir logo di dada, lengan, atau punggung.', alt: 'Gedung perkantoran dilihat dari bawah' },
  { jenis: 'polo', foto: 'kantor', fokus: '48%', nama: 'Karyawan kantor', isi: 'Polo berkerah dengan logo dibordir komputer.', alt: 'Rapat tim di ruang kantor' },
  { jenis: 'kaos', foto: 'komunitas', fokus: '50%', nama: 'Acara dan komunitas', isi: 'Kaos katun dengan sablon plastisol atau full color.', alt: 'Sekelompok teman duduk berangkulan menghadap laut' },
  { jenis: 'jersey', foto: 'olahraga', fokus: '52%', nama: 'Tim olahraga', isi: 'Jersey dryfit, motifnya dicetak penuh sesuai desain tim.', alt: 'Pertandingan sepak bola malam di bawah lampu sorot' },
];

/**
 * Klik ditangkap di panel supaya fotonya ikut bisa ditekan; tombolnya untuk papan ketik dan pembaca layar.
 * Produk dipilih dari siapa pemakainya. Pilihannya dipakai bersama tahap jahit dan kalkulator di beranda.
 * Tinggi keseluruhan tetap, jadi pilihan dari kalkulator tidak menggeser halaman.
 */
export default function KebutuhanSeragam({ daftar, produk, onPilih }) {
  return (
    <ul className="butuh">
      {KEBUTUHAN.map(({ jenis, foto, fokus, nama, isi, alt }, i) => {
        const p = jenisProduk(produk.nama_layanan) === jenis ? produk : daftar.find((d) => jenisProduk(d.nama_layanan) === jenis);
        const terbuka = p === produk;
        return p && (
          <li key={jenis} className="butuh-panel" data-buka={terbuka || undefined} onClick={() => onPilih(p.nama_layanan)} style={{ '--i': i, '--fokus': fokus }}>
            <div className="butuh-foto"><img src={`/foto/${foto}.webp`} alt={alt} loading="lazy" /></div>
            <div className="butuh-dasar">
              <h3>
                <button type="button" aria-expanded={terbuka} aria-controls={`butuh-${jenis}`} className="butuh-tombol">{nama}</button>
              </h3>
              <div id={`butuh-${jenis}`} className="butuh-rinci">
                <p className="max-w-md text-base leading-relaxed text-slate-200">{isi}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1">
                  <p className="text-base font-semibold tabular-nums">mulai {formatRupiah(p.harga_dasar)}</p>
                  <Link to={`/layanan/${p.id}`} className="inline-flex min-h-11 items-center text-base font-semibold underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-white">Bahan dan ukuran</Link>
                </div>
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
