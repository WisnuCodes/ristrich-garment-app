const LIPATAN = [0, 1, 2, 3, 4, 5];

/** Isi satu lipatan, dibulatkan ke 1, 2, atau 5 kali kelipatan sepuluh supaya ukuran terbanyak muat dalam enam lipatan. */
export function isiLipatan(items) {
  const perlu = Math.max(1, ...items.flatMap((item) => Object.values(item.ukuran || {}))) / LIPATAN.length;
  const puluhan = 10 ** Math.floor(Math.log10(perlu));
  return Math.max(1, [1, 2, 5, 10].map((n) => n * puluhan).find((n) => n >= perlu));
}

/** Rak berisi lipatan baju. Tinggi tumpukannya mengikuti jumlah stok satu ukuran. */
export default function RakLipatan({ nilai, satuan, berubah }) {
  return (
    <span aria-hidden="true" className="stok-rak" data-berubah={berubah || undefined}>
      {LIPATAN.map((n) => <i key={n} data-ada={nilai > n * satuan || undefined} style={{ '--n': n }} />)}
    </span>
  );
}
