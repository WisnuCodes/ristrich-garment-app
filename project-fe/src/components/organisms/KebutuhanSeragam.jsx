import { Link } from 'react-router-dom';
import { jenisProduk } from '../atoms/ikon';
import { formatRupiah } from '../../constants/orderOptions';

const KEBUTUHAN = [
  { jenis: 'rompi', foto: 'lapangan', nama: 'Tim lapangan', isi: 'Rompi dan wearpack. Pita reflektor, furing, dan saku bisa ditambah.', alt: 'Tujuh pekerja berhelm dan berompi reflektor di lokasi konstruksi' },
  { jenis: 'kemeja', foto: 'dinas', nama: 'Dinas dan instansi', isi: 'Kemeja PDH dan PDL dengan bordir logo di dada, lengan, atau punggung.', alt: 'Gedung perkantoran dilihat dari bawah' },
  { jenis: 'polo', foto: 'kantor', nama: 'Karyawan kantor', isi: 'Polo berkerah dengan logo dibordir komputer.', alt: 'Rapat tim di ruang kantor' },
  { jenis: 'kaos', foto: 'komunitas', nama: 'Acara dan komunitas', isi: 'Kaos katun dengan sablon plastisol atau full color.', alt: 'Sekelompok teman duduk berangkulan menghadap laut' },
  { jenis: 'jersey', foto: 'olahraga', nama: 'Tim olahraga', isi: 'Jersey dryfit, motifnya dicetak penuh sesuai desain tim.', alt: 'Pertandingan sepak bola malam di bawah lampu sorot' },
];

/** Produk dipilih dari siapa pemakainya. Kebutuhan yang produknya sudah tidak dijual ikut hilang. */
export default function KebutuhanSeragam({ daftar }) {
  return (
    <ul className="butuh">
      {KEBUTUHAN.map(({ jenis, foto, nama, isi, alt }) => {
        const produk = daftar.find((p) => jenisProduk(p.nama_layanan) === jenis);
        return produk && (
          <li key={jenis} className="butuh-butir">
            <Link to={`/layanan/${produk.id}`} className="group block rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-700">
              <div className="butuh-foto overflow-clip rounded-lg bg-slate-200">
                <img src={`/foto/${foto}.webp`} alt={alt} loading="lazy" className="h-full w-full object-cover" />
              </div>
              <h3 className="mt-4 font-display text-xl font-bold tracking-tight decoration-amber-500 decoration-2 underline-offset-4 group-hover:underline lg:text-2xl">{nama}</h3>
              <p className="mt-1 max-w-md text-base leading-relaxed text-slate-700">{isi}</p>
              <p className="mt-2 text-base font-semibold tabular-nums">mulai {formatRupiah(produk.harga_dasar)}</p>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
