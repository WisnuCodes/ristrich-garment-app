import { createSvgIcon } from '@mui/material/utils';

/*
 * Ikon Ristrich: kisi 24, garis 1.75, ujung membulat. Garis putus-putus selalu berarti jahitan.
 * Ukuran dan warna mengikuti SvgIcon, jadi fontSize, sx, dan className tetap berlaku.
 */
const ikon = (nama, d, { jahit, isi } = {}) => createSvgIcon(
  <g fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
    {jahit && <path d={jahit} strokeWidth="1.5" strokeDasharray="1.6 2.6" />}
    {isi && <path d={isi} fill="currentColor" stroke="none" />}
  </g>,
  nama,
);
const bulat = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0-${2 * r} 0z`;

// Umum
export const IkonCek = ikon('Cek', 'M5 12.5l4.5 4.5L19 7.5');
export const IkonCekGanda = ikon('CekGanda', 'M2.5 12.5L7 17l8.5-9.5M12 16.5l.5.5L21.5 7.5');
export const IkonTutup = ikon('Tutup', 'M6 6l12 12M18 6L6 18');
export const IkonTambah = ikon('Tambah', 'M12 5v14M5 12h14');
export const IkonKurang = ikon('Kurang', 'M5 12h14');
export const IkonCari = ikon('Cari', `${bulat(10.5, 10.5, 6.5)}M15.3 15.3l5.2 5.2`);
export const IkonPerbesar = ikon('Perbesar', `${bulat(10.5, 10.5, 6.5)}M15.3 15.3l5.2 5.2M10.5 8v5M8 10.5h5`);
export const IkonMenu = ikon('Menu', 'M4 6.5h16M4 12h16M4 17.5h10');
export const IkonLainnya = ikon('Lainnya', `${bulat(12, 5.5, 0.6)}${bulat(12, 12, 0.6)}${bulat(12, 18.5, 0.6)}`);
export const IkonPanahKiri = ikon('PanahKiri', 'M19.5 12h-15M10.5 6l-6 6 6 6');
export const IkonPanahKanan = ikon('PanahKanan', 'M4.5 12h15M13.5 6l6 6-6 6');
export const IkonPanahBawah = ikon('PanahBawah', 'M12 4.5v15M6 13.5l6 6 6-6');
export const IkonSudutKiri = ikon('SudutKiri', 'M14.5 6l-6 6 6 6');
export const IkonSudutKanan = ikon('SudutKanan', 'M9.5 6l6 6-6 6');
export const IkonSudutBawah = ikon('SudutBawah', 'M6 9.5l6 6 6-6');
export const IkonJam = ikon('Jam', `${bulat(12, 12, 8.5)}M12 7.5V12l3 2`);
export const IkonBintang = ikon('Bintang', '', { isi: 'M12 2.8l2.8 5.8 6.4.9-4.6 4.4 1.1 6.3-5.7-3-5.7 3 1.1-6.3L2.8 9.5l6.4-.9z' });
export const IkonBintangKosong = ikon('BintangKosong', 'M12 3.8l2.5 5.2 5.7.8-4.1 4 1 5.6-5.1-2.7-5.1 2.7 1-5.6-4.1-4 5.7-.8z');
export const IkonUnduh = ikon('Unduh', 'M12 4v11.5M7 10.5l5 5 5-5M5 20h14');
export const IkonUbah = ikon('Ubah', 'M4.5 19.5l1-4.5L16 4.5 19.5 8 9 18.5zM13.5 7l3.5 3.5');
export const IkonUbahStatus = ikon('UbahStatus', 'M4 6h13M4 11h7M4 16h4M11.5 20l.7-3.2 6-6 2.5 2.5-6 6z');
export const IkonLihat = ikon('Lihat', `M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z${bulat(12, 12, 2.75)}`);
export const IkonSembunyi = ikon('Sembunyi', 'M4 4l16 16M9.5 5.9A9 9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a17 17 0 0 1-2.7 3.4M6.2 7.6A16 16 0 0 0 2.5 12S6 18.5 12 18.5a9 9 0 0 0 4-.9M10 10.1a2.75 2.75 0 0 0 3.9 3.9');
export const IkonHapus = ikon('Hapus', 'M4.5 7h15M9.5 7V4.5h5V7M6.5 7l.8 12.5h9.4L17.5 7M10.5 11v5M13.5 11v5');
export const IkonKirim = ikon('Kirim', 'M20.5 3.5l-17 6.5 7 3.5L14 20.5zM20.5 3.5l-10 10');
export const IkonLonceng = ikon('Lonceng', 'M6.5 16V11a5.5 5.5 0 0 1 11 0v5l1.5 2H5zM12 3v2.5M10 21h4');
export const IkonChat = ikon('Chat', 'M4 4.5h16V16h-9l-4.5 4v-4H4z', { jahit: 'M8 10.25h8' });
export const IkonChatGanda = ikon('ChatGanda', 'M3 4h12.5v9H9l-3.5 3v-3H3zM18.5 8.5H21v9h-2.5v3l-3.5-3H9.5');
export const IkonKeluar = ikon('Keluar', 'M13.5 4.5H5v15h8.5M10 12h10.5M17 8.5l3.5 3.5-3.5 3.5');
export const IkonAkun = ikon('Akun', `${bulat(12, 8, 3.75)}M4.5 20.5c.5-4 3.2-6 7.5-6s7 2 7.5 6`);
export const IkonOrang = ikon('Orang', `${bulat(9, 8, 3.25)}M2.5 19.5c.4-3.7 2.6-5.5 6.5-5.5s6.1 1.8 6.5 5.5M15.5 5a3.25 3.25 0 0 1 0 6M18 14.4c2 .8 3.2 2.5 3.5 5.1`);
export const IkonOrangTambah = ikon('OrangTambah', `${bulat(9.5, 8, 3.5)}M2.5 19.5c.4-3.7 2.8-5.5 7-5.5 1.6 0 3 .3 4 .8M18 13.5v6M15 16.5h6`);
export const IkonFoto = ikon('Foto', `M3.5 5h17v14h-17zM4 16.5l4.5-4 3.5 3 4-4 4.5 4.5${bulat(8.5, 9, 1.25)}`);
export const IkonFotoTambah = ikon('FotoTambah', 'M13 5H3.5v14h17v-7.5M4 16.5l4.5-4 3.5 3 3-3 5.5 4.5M18.5 2.5v6M15.5 5.5h6');
export const IkonVideo = ikon('Video', 'M3 6.5h12.5v11H3zM15.5 10.5L21 7.5v9l-5.5-3');
export const IkonPutar = ikon('Putar', '', { isi: 'M8 4.8v14.4c0 .5.5.8.9.5l11.2-7.2a.6.6 0 0 0 0-1L8.9 4.3a.6.6 0 0 0-.9.5z' });
export const IkonPeringatan = ikon('Peringatan', 'M12 4L2.8 19.5h18.4zM12 10v4.5M12 17v.1');
export const IkonGalat = ikon('Galat', `${bulat(12, 12, 8.5)}M12 7.5V13M12 16.2v.1`);
export const IkonBerhasil = ikon('Berhasil', `${bulat(12, 12, 8.5)}M8 12.3l2.8 2.8 5.2-5.7`);
export const IkonBatal = ikon('Batal', `${bulat(12, 12, 8.5)}M9 9l6 6M15 9l-6 6`);
export const IkonBeranda = ikon('Beranda', 'M3.5 11.2L12 4l8.5 7.2M5.5 9.5v11h13v-11M9.8 20.5v-6h4.4v6');
export const IkonDasbor = ikon('Dasbor', 'M4 4h7v9H4zM14 4h6v5h-6zM14 12h6v8h-6zM4 16h7v4H4z');
export const IkonKalender = ikon('Kalender', 'M4 5.5h16V20H4zM4 10h16M8.5 3.5V7M15.5 3.5V7', { jahit: 'M8 15h8' });
export const IkonGrafik = ikon('Grafik', 'M4 4v16h16M7.5 15.5l3.6-4.6 3.2 2.6 4.7-6.5');
export const IkonHitung = ikon('Hitung', 'M5 3.5h14v17H5zM8.5 7.5h7M8.7 12v.1M12 12v.1M15.3 12v.1M8.7 16v.1M12 16h3.3');
export const IkonNota = ikon('Nota', 'M5.5 3.5h13v17l-2.2-1.6-2.1 1.6-2.2-1.6-2.2 1.6-2.1-1.6-2.2 1.6zM9 8h6', { jahit: 'M9 12.5h6' });
export const IkonUang = ikon('Uang', `M3 6.5h18v11H3z${bulat(12, 12, 2.5)}M6.3 12v.1M17.7 12v.1`);
export const IkonLokasi = ikon('Lokasi', `M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11z${bulat(12, 10, 2.5)}`);
export const IkonTelepon = ikon('Telepon', 'M5 4h4l1.5 4.5-2 1.5a12 12 0 0 0 5.5 5.5l1.5-2L20 15v4a1.5 1.5 0 0 1-1.6 1.5A15.5 15.5 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z');
export const IkonSurat = ikon('Surat', 'M3.5 5.5h17v13h-17zM4 6.5l8 6.5 8-6.5');
export const IkonGedung = ikon('Gedung', 'M3 20.5h18M5 20.5v-12l5 3v-3l5 3V4h4v16.5M9 16h1.5M14 16h1.5');
export const IkonBagikan = ikon('Bagikan', `${bulat(18, 5.5, 2.5)}${bulat(6, 12, 2.5)}${bulat(18, 18.5, 2.5)}M8.2 10.8l7.6-4.2M8.2 13.2l7.6 4.1`);
export const IkonSalin = ikon('Salin', 'M8.5 8.5H20V20H8.5zM15.5 8.5V4H4v11.5h4.5');
export const IkonUlasan = ikon('Ulasan', 'M4 4.5h16V16h-9l-4.5 4v-4H4z', { isi: 'M12 6.6l1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.2-2.4 1.2.5-2.6-1.9-1.8 2.6-.4z' });
export const IkonPerisai = ikon('Perisai', 'M12 3.5l7.5 2.7v5.3c0 4.6-3 7.6-7.5 9-4.5-1.4-7.5-4.4-7.5-9V6.2zM8.7 12l2.3 2.3 4.3-4.6');
export { default as IkonWhatsApp } from '@mui/icons-material/WhatsApp';

// Garmen
const BADAN = 'L4 6.2 2.5 11l3.5 1v8.5h12V12l3.5-1L20 6.2';
export const IkonKaos = ikon('Kaos', `M8.5 4${BADAN} 15.5 4c-.6 1.7-1.8 2.6-3.5 2.6S9.1 5.7 8.5 4z`, { jahit: 'M8.6 17.6h7' });
export const IkonKemeja = ikon('Kemeja', `M9 3.5${BADAN} 15 3.5l-3 3.3zM9 3.5l-.7 4L12 6.8l3.7.7-.7-4M12 6.8v13.7M14.7 11.5h1.1`);
export const IkonPolo = ikon('Polo', `M9 3.5${BADAN} 15 3.5M9 3.5L8.6 8 12 6.6 15.4 8 15 3.5zM12 6.6v5.6`, { jahit: 'M8.6 17.6h7' });
export const IkonJaket = ikon('Jaket', 'M8.5 3.5L4.8 6 2.5 18.2l3 .6L7 12.5v8h10v-8l1.5 6.3 3-.6L19.2 6l-3.7-2.5L12 7zM7 17.5h10', { jahit: 'M12 8.6v8' });
export const IkonRompi = ikon('Rompi', 'M8 3.5L5.5 5v3.5c0 1.7-.4 2.7-1.2 3.4v8.6h15.4v-8.6c-.8-.7-1.2-1.7-1.2-3.4V5L16 3.5l-4 5.6zM12 9.1v11.4', { jahit: 'M4.6 15.5h15' });
export const IkonJersey = ikon('Jersey', `M8.8 3.8${BADAN} 15.2 3.8 12 7.2zM10 11.2h4l-2.3 5.6`);
export const IkonGantungan = ikon('Gantungan', 'M10 5.3a2 2 0 1 1 3 1.7c-.7.4-1 .8-1 1.6v.4L3 15.4c-1 .7-.5 2.1.7 2.1h16.6c1.2 0 1.7-1.4.7-2.1L12 9');
export const IkonKain = ikon('Kain', `M17 4.5H3.5v7M17 11.5H3.5V20h11v-8.5${bulat(17, 8, 3.5)}M17 8v.1`, { jahit: 'M6.4 16.6h5.5' });
export const IkonJarum = ikon('Jarum', 'M4 20L16.6 6.3c1-1.1 2.3-1.6 2.9-1s.1 1.9-1 2.9zM17.8 6.2C15.5 2.6 11 2.8 10 5.3s1 4.2-1.2 5.6-5.3-.3-5-3.4');
export const IkonMeteran = ikon('Meteran', `${bulat(9.5, 9.5, 6)}M3.5 9.5v4a6 6 0 0 0 6 6h11v-4h-11M13.5 15.5v2M17 15.5v2M9.5 9.5v.1`);
export const IkonGunting = ikon('Gunting', `${bulat(6.5, 17.5, 2.75)}${bulat(17.5, 17.5, 2.75)}M8.2 15.3L16.5 3.5M15.8 15.3L7.5 3.5`);
export const IkonMesinJahit = ikon('MesinJahit', 'M3 16.5h18v4H3zM18.5 16.5v-12H7A2.5 2.5 0 0 0 4.5 7v3.5h4V9h5.5v7.5M6.5 10.5V14M21 6.5v3');
export const IkonSetrika = ikon('Setrika', 'M3 17.5h18l-1.7-7.4A3 3 0 0 0 16.4 8H9M3 17.5c.4-4 3.2-6 7-6h9.5', { jahit: 'M4 20.75h16' });
export const IkonBordir = ikon('Bordir', `${bulat(12, 13, 8)}${bulat(12, 13, 5.5)}M10.5 5V2.8h3V5M9.3 12l2 2M11.3 12l-2 2M12.7 12l2 2M14.7 12l-2 2`);
export const IkonSablon = ikon('Sablon', 'M9.5 6h-6v14.5h17V6h-6M12 2.8V9M7 9h10v3H7z', { jahit: 'M7.5 16.2h9' });
export const IkonKancing = ikon('Kancing', `${bulat(12, 12, 8.5)}M10 10v.1M14 10v.1M10 14v.1M14 14v.1`);
export const IkonLabel = ikon('Label', `M12.5 3.5H20.5v8L11.5 20.5l-8-8zM16.7 7.3v.1`, { jahit: 'M8.6 12.6l3.2 3.2' });
export const IkonPaket = ikon('Paket', 'M3.5 7.5L12 3.5l8.5 4v9l-8.5 4-8.5-4zM3.5 7.5l8.5 4 8.5-4M12 11.5v9M7.7 5.5l8.6 4.1v3');
export const IkonTruk = ikon('Truk', `M4.8 17H2.5V6h11v11H9.2M13.5 9.5h4L21.5 13v4h-2.3M14.8 17h-1.3${bulat(7, 17, 2.2)}${bulat(17, 17, 2.2)}`);

const PRODUK = [
  [/polo/i, IkonPolo, 'polo'],
  [/jersey|jersi/i, IkonJersey, 'jersey'],
  [/rompi/i, IkonRompi, 'rompi'],
  [/jaket|hoodie|parka|bomber|sweater|wearpack|coverall/i, IkonJaket, 'jaket'],
  [/kemeja|pdh|pdl/i, IkonKemeja, 'kemeja'],
  [/kaos|kaus|t-?shirt/i, IkonKaos, 'kaos'],
];

/** Jenis potongan dari nama produk, atau undefined kalau namanya tidak dikenal. */
export const jenisProduk = (nama = '') => PRODUK.find(([pola]) => pola.test(nama))?.[2];

/** Siluet sesuai nama produk. Produk baru dari admin yang tidak dikenal memakai gantungan baju. */
export function IkonProduk({ nama = '', ...props }) {
  const Ikon = PRODUK.find(([pola]) => pola.test(nama))?.[1] || IkonGantungan;
  return <Ikon aria-hidden="true" {...props} />;
}
