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

/*
 * Tarif dalam Rupiah per pcs. Harga dasar kategori sama dengan kalkulator di
 * beranda; tarif bahan dan tambahan adalah angka acuan yang harus disesuaikan
 * dengan daftar harga workshop. Hasilnya hanya perkiraan, harga final
 * ditetapkan admin setelah desain dicek.
 */
export const KATEGORI_HARGA = {
  'Kemeja PDH & PDL Instansi': {
    basePrice: 95000,
    bahan: {
      'American Drill 1919': 0,
      'Nagata Drill Japan': 10000,
      'Taipan Tropical': 5000,
      'Castillo Drill': 3000,
    },
  },
  'Kaos Oblong & Sablon Distro': {
    basePrice: 48000,
    bahan: {
      'Cotton Combed 30s Reaktif': 0,
      'Cotton Combed 24s': 3000,
      'Cotton Bamboo 30s': 12000,
      'Supima Cotton': 20000,
    },
  },
  'Polo Shirt Bordir Komputer': {
    basePrice: 68000,
    bahan: {
      'Lacoste Pique CVC 24s': 0,
      'Lacoste Katun 100%': 8000,
      'Katun Honeycomb Pique': 4000,
    },
  },
  'Jaket Bomber, Parka & Hoodie': {
    basePrice: 125000,
    bahan: {
      'Cotton Fleece Tebal 300gsm': 0,
      'Taslan Waterproof Balon': 10000,
      'Baby Terry Premium': 5000,
    },
  },
  'Rompi Safety Lapangan & Wearpack': {
    basePrice: 110000,
    bahan: {
      'Ribstop Tornado': 0,
      'Drill Heavy Weight': 5000,
      'Parasut Ripstop Furing Mesh': 8000,
    },
  },
  'Jersey Printing Sublimasi Custom': {
    basePrice: 65000,
    bahan: {
      'Dryfit Milano': 0,
      'Dryfit Brazil': 0,
      'Serena Premium': 6000,
      'Waffle Hexagon': 8000,
    },
  },
};

export const KATEGORI_OPTIONS = Object.keys(KATEGORI_HARGA);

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

export const TAMBAHAN = [
  {
    id: 'lengan_panjang',
    label: 'Lengan panjang',
    harga: 10000,
    kategori: ['Kemeja PDH & PDL Instansi', 'Kaos Oblong & Sablon Distro', 'Polo Shirt Bordir Komputer', 'Jersey Printing Sublimasi Custom'],
  },
  {
    id: 'furing',
    label: 'Furing / lapisan dalam',
    harga: 20000,
    kategori: ['Jaket Bomber, Parka & Hoodie', 'Rompi Safety Lapangan & Wearpack'],
  },
  {
    id: 'scotchlite',
    label: 'Scotchlite reflektor',
    harga: 15000,
    kategori: ['Rompi Safety Lapangan & Wearpack', 'Kemeja PDH & PDL Instansi', 'Jaket Bomber, Parka & Hoodie'],
  },
  {
    id: 'saku_tambahan',
    label: 'Saku tambahan',
    harga: 5000,
    kategori: ['Kemeja PDH & PDL Instansi', 'Rompi Safety Lapangan & Wearpack', 'Jaket Bomber, Parka & Hoodie'],
  },
  {
    id: 'kancing_logo',
    label: 'Kancing custom berlogo',
    harga: 6000,
    kategori: ['Kemeja PDH & PDL Instansi', 'Polo Shirt Bordir Komputer'],
  },
];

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
export function hitungEstimasi({ kategori, jenisBahan, bordir, jumlahEmblem, sablonJenis, sablonPosisi, tambahan, totalPcs }) {
  const kat = KATEGORI_HARGA[kategori];
  if (!kat) return null;

  const bahanKnown = Object.prototype.hasOwnProperty.call(kat.bahan, jenisBahan);
  const hargaBahan = bahanKnown ? kat.bahan[jenisBahan] : 0;
  const diskon = getQtyDiscount(totalPcs);
  const dasarSetelahDiskon = Math.round((kat.basePrice + hargaBahan) * diskon);

  const rincian = [
    { label: 'Harga dasar', nilai: kat.basePrice },
  ];
  if (hargaBahan > 0) rincian.push({ label: `Bahan ${jenisBahan}`, nilai: hargaBahan });
  if (diskon < 1) {
    rincian.push({
      label: `Potongan kuantitas ${Math.round((1 - diskon) * 100)}%`,
      nilai: dasarSetelahDiskon - (kat.basePrice + hargaBahan),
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

  TAMBAHAN.filter((t) => tambahan.includes(t.id) && t.kategori.includes(kategori)).forEach((t) => {
    rincian.push({ label: t.label, nilai: t.harga });
  });

  const hargaSatuan = rincian.reduce((sum, r) => sum + r.nilai, 0);

  return {
    rincian,
    hargaSatuan,
    total: hargaSatuan * totalPcs,
    bahanKnown,
  };
}

export function formatRupiah(num) {
  const abs = Math.abs(num).toLocaleString('id-ID');
  return `${num < 0 ? '−' : ''}Rp ${abs}`;
}
