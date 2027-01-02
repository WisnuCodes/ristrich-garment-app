export const SIZE_CHART = [
  { size: 'S', dada: 48, badan: 68, lengan: 58 },
  { size: 'M', dada: 51, badan: 70, lengan: 59 },
  { size: 'L', dada: 54, badan: 72, lengan: 60 },
  { size: 'XL', dada: 57, badan: 74, lengan: 61 },
  { size: 'XXL', dada: 60, badan: 76, lengan: 62 },
  { size: '3XL', dada: 63, badan: 78, lengan: 63 },
];

export const FABRIC_COLORS = [
  { name: 'Hitam', hex: '#151515' },
  { name: 'Putih', hex: '#FFFFFF' },
  { name: 'Putih Tulang', hex: '#EFE9DA' },
  { name: 'Abu Misty', hex: '#B8BCC2' },
  { name: 'Abu Tua', hex: '#4A4F57' },
  { name: 'Navy', hex: '#1F2A44' },
  { name: 'Biru Benhur', hex: '#1F4FA0' },
  { name: 'Khaki', hex: '#C2A878' },
  { name: 'Coklat Tua', hex: '#5A3E2B' },
  { name: 'Hijau Army', hex: '#4B5320' },
  { name: 'Hijau Botol', hex: '#0F4D3A' },
  { name: 'Maroon', hex: '#6B1E2A' },
  { name: 'Merah Cabe', hex: '#C21F2F' },
  { name: 'Oranye Safety', hex: '#F2661B' },
  { name: 'Kuning Stabilo', hex: '#D8E21C' },
];

/** Warna yang ditawarkan di beranda dan katalog. Formulir pesanan menampilkan semuanya. */
export const WARNA_POPULER = ['Khaki', 'Navy', 'Hitam', 'Putih', 'Maroon', 'Biru Benhur', 'Hijau Army', 'Oranye Safety'];

/*
 * Tarif dalam Rupiah per pcs. Harga dasar, bahan, dan tambahan yang berlaku untuk
 * tiap produk diatur admin di halaman Produk. Yang ditagihkan adalah hitungan server di
 * project-be/app/Services/HargaPesanan.php, jadi tarif di kedua berkas harus sama.
 */
export const BORDIR_POSISI = [
  { id: 'dada_kiri', label: 'Dada kiri', harga: 6000 },
  { id: 'dada_kanan', label: 'Dada kanan', harga: 6000 },
  { id: 'lengan_kiri', label: 'Lengan kiri', harga: 5000 },
  { id: 'lengan_kanan', label: 'Lengan kanan', harga: 5000 },
  { id: 'punggung', label: 'Punggung (besar)', harga: 15000 },
];

export const HARGA_EMBLEM = 7500;

export const SABLON_JENIS = [
  { id: 'tidak', label: 'Tanpa sablon', harga: 0 },
  { id: 'plastisol', label: 'Plastisol 1–2 warna', harga: 8000 },
  { id: 'dtf', label: 'Full color (DTF)', harga: 15000 },
];

export const SABLON_POSISI = [
  { id: 'depan', label: 'Depan' },
  { id: 'belakang', label: 'Belakang' },
  { id: 'lengan', label: 'Lengan' },
];

// Daftar id harus sama dengan Layanan::TAMBAHAN di server.
export const TAMBAHAN = [
  { id: 'lengan_panjang', label: 'Lengan panjang', harga: 10000 },
  { id: 'furing', label: 'Furing / lapisan dalam', harga: 20000 },
  { id: 'scotchlite', label: 'Scotchlite reflektor', harga: 15000 },
  { id: 'saku_tambahan', label: 'Saku tambahan', harga: 5000 },
  { id: 'kancing_logo', label: 'Kancing custom berlogo', harga: 6000 },
];

export const tambahanProduk = (produk) => TAMBAHAN.filter((t) => produk?.tambahan?.includes(t.id));

export const POTONGAN_KUANTITAS = [
  { minPcs: 200, faktor: 0.88 },
  { minPcs: 100, faktor: 0.92 },
  { minPcs: 50, faktor: 0.96 },
];

export function getQtyDiscount(qty) {
  return POTONGAN_KUANTITAS.find((t) => qty >= t.minPcs)?.faktor ?? 1;
}

/**
 * Menghitung perkiraan harga. Diskon kuantitas hanya berlaku untuk harga dasar
 * dan bahan; ongkos bordir, emblem, sablon, dan tambahan dihitung penuh.
 */
export function hitungEstimasi({ produk, jenisBahan, bordir, jumlahEmblem, sablonJenis, sablonPosisi, tambahan, totalPcs }) {
  if (!produk?.harga_dasar) return null;

  const bahan = produk.bahan?.find((b) => b.nama === jenisBahan);
  const hargaBahan = bahan?.selisih ?? 0;
  const diskon = getQtyDiscount(totalPcs);
  const dasarSetelahDiskon = Math.round((produk.harga_dasar + hargaBahan) * diskon);

  const rincian = [
    { label: 'Harga dasar', nilai: produk.harga_dasar },
  ];
  if (hargaBahan > 0) rincian.push({ label: `Bahan ${jenisBahan}`, nilai: hargaBahan });
  if (diskon < 1) {
    rincian.push({
      label: `Potongan kuantitas ${Math.round((1 - diskon) * 100)}%`,
      nilai: dasarSetelahDiskon - (produk.harga_dasar + hargaBahan),
    });
  }

  BORDIR_POSISI.filter((p) => bordir.includes(p.id)).forEach((p) => {
    rincian.push({ label: `Bordir ${p.label.toLowerCase()}`, nilai: p.harga });
  });

  if (jumlahEmblem > 0) {
    rincian.push({ label: `Emblem tempel × ${jumlahEmblem}`, nilai: HARGA_EMBLEM * jumlahEmblem });
  }

  const sablon = SABLON_JENIS.find((s) => s.id === sablonJenis);
  if (sablon && sablon.harga > 0 && sablonPosisi.length > 0) {
    rincian.push({
      label: `Sablon ${sablon.label.toLowerCase()} × ${sablonPosisi.length} titik`,
      nilai: sablon.harga * sablonPosisi.length,
    });
  }

  tambahanProduk(produk).filter((t) => tambahan.includes(t.id)).forEach((t) => {
    rincian.push({ label: t.label, nilai: t.harga });
  });

  const hargaSatuan = rincian.reduce((sum, r) => sum + r.nilai, 0);

  return {
    rincian,
    hargaSatuan,
    total: hargaSatuan * totalPcs,
    bahanKnown: Boolean(bahan),
  };
}

/** Formulir pesan yang sudah terisi pilihan di halaman produk. */
export function tautanPesan(item, { bahan, warna, bordir, sablonJenis, sablonPosisi, tambahan }) {
  return `/pesan?${new URLSearchParams({
    kategori: item.nama_layanan,
    ...(bahan && { bahan }),
    ...(warna && { warna }),
    ...(bordir.length && { bordir: bordir.join() }),
    ...(sablonJenis !== 'tidak' && sablonPosisi.length && { sablon: sablonJenis, posisi: sablonPosisi.join() }),
    ...(tambahan.length && { tambahan: tambahan.join() }),
  })}`;
}

export function formatRupiah(num) {
  const abs = Math.abs(num).toLocaleString('id-ID');
  return `${num < 0 ? '−' : ''}Rp ${abs}`;
}
