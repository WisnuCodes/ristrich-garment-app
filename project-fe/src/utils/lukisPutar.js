import { gayaKain } from '../components/molecules/AdeganLacak';

/** Banyak sudut render dalam satu putaran. Berkasnya di public/putar/<jenis>, cara membuatnya di docs/produk-3d. */
export const BINGKAI = 72;
const L = 900;
const T = 1000;
const LAMA_CELUP = 900;
const LAMA_JAHIT = 700;

const gambar = (src) => new Promise((ok, gagal) => {
  const g = new Image();
  g.onload = () => ok(g);
  g.onerror = gagal;
  g.src = src;
});
const pelan = (t) => 1 - (1 - t) ** 3;
const gelap = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return 1 - (r * 0.3 + g * 0.59 + b * 0.11) / 255;
};

/**
 * Melukis satu sudut produk dari lapisan abu-abu yang diwarnai di kanvas: kain, lalu benang dan kancing, lalu bagian berwarna tetap (pita reflektif), lalu bordir yang dipilih.
 * Hasilnya fungsi `lukis(sudut, { warna, bordir })` yang mengembalikan true selama masih ada yang bergerak.
 */
export function buatPelukis(kanvas, jenis, { tenang, onSiap, onGagal }) {
  const ctx = kanvas.getContext('2d');
  const meja = Object.assign(document.createElement('canvas'), { width: L, height: T });
  const m = meja.getContext('2d');
  const hemat = navigator.connection?.saveData;
  const jarak = hemat ? 6 : window.matchMedia('(max-width: 1023.98px)').matches ? 2 : 1;
  const stok = {}; // lapisan -> bingkai -> Image
  const diminta = new Set();
  let letak = null; // kotak tiap potongan bordir di kanvas
  let mulai = false;
  let ditutup = false;
  let warnaLama = null;
  let warnaKini = null;
  let waktuWarna = 0;
  const waktuBordir = {};

  async function muatLapisan(nama, bingkai) {
    if (diminta.has(nama)) return;
    diminta.add(nama);
    stok[nama] = [];
    // Bingkai yang berjauhan dulu, supaya putarannya sudah utuh sebelum semuanya selesai.
    const bobot = (i) => [8, 4, 2, 1].findIndex((n) => i % n === 0);
    const antre = bingkai.filter((i) => i % jarak === 0).sort((a, b) => bobot(a) - bobot(b));
    await Promise.all(Array.from({ length: 4 }, async () => {
      while (antre.length && !ditutup) {
        const i = antre.shift();
        try {
          stok[nama][i] = await gambar(`/putar/${jenis}/${nama}/${i}.webp`);
          if (!ditutup) onSiap();
        } catch { /* sudut ini memakai tetangganya */ }
      }
    }));
  }

  const semua = [...Array(BINGKAI).keys()];
  async function muat() {
    if (mulai) return;
    mulai = true;
    try {
      const [k, b, kotak] = await Promise.all([
        gambar(`/putar/${jenis}/kain/0.webp`), gambar(`/putar/${jenis}/benang/0.webp`), fetch(`/putar/${jenis}/letak.json`).then((r) => r.json()),
      ]);
      if (ditutup) return;
      letak = kotak;
      muatLapisan('kain', semua);
      muatLapisan('benang', semua);
      stok.kain[0] = k;
      stok.benang[0] = b;
      onSiap();
    } catch {
      if (!ditutup) onGagal();
    }
  }

  /** Bingkai terdekat yang kain dan benangnya sudah ada. */
  function terdekat(f) {
    for (let d = 0; d <= BINGKAI / 2; d += 1) {
      for (const i of [(f + d) % BINGKAI, (f - d + BINGKAI) % BINGKAI]) if (stok.kain?.[i] && stok.benang?.[i]) return i;
    }
    return -1;
  }

  /** Pewarnaan: kalikan warna ke gambar abu-abu, lalu potong lagi dengan siluetnya. */
  function celup(img, isi, kilap) {
    m.globalCompositeOperation = 'copy';
    m.drawImage(img, 0, 0, L, T);
    m.globalCompositeOperation = 'multiply';
    isi();
    if (kilap > 0) {
      m.globalCompositeOperation = 'screen';
      m.globalAlpha = kilap;
      m.drawImage(img, 0, 0, L, T);
      m.globalAlpha = 1;
    }
    m.globalCompositeOperation = 'destination-in';
    m.drawImage(img, 0, 0, L, T);
    ctx.drawImage(meja, 0, 0);
  }

  function lukis(sudut, { warna, bordir }) {
    const gaya = gayaKain(warna);
    const sekarang = performance.now();
    if (gaya['--kain'] !== warnaKini?.['--kain']) {
      warnaLama = warnaKini;
      warnaKini = gaya;
      waktuWarna = sekarang;
    }
    if (!letak) return false;
    ['tetap', ...bordir].forEach((id) => { if (letak[id]) muatLapisan(id, Object.keys(letak[id]).map(Number)); });

    const f = terdekat(((Math.round((sudut / 360) * BINGKAI) % BINGKAI) + BINGKAI) % BINGKAI);
    const t = !warnaLama || tenang ? 1 : Math.min(1, (sekarang - waktuWarna) / LAMA_CELUP);
    const batas = T * (1 - pelan(t)) + 60 * (1 - t);

    // Warna baru naik dari ujung bawah seperti kain yang dicelup, dengan permukaan yang sedikit beriak.
    const isi = (kunci) => () => {
      // Dua bidang yang tidak saling menindih, karena warnanya dikalikan.
      const bidang = (warnanya, tepi) => {
        m.fillStyle = warnanya;
        m.beginPath();
        m.moveTo(0, tepi);
        for (let x = 0; x <= L; x += 30) m.lineTo(x, t < 1 ? batas + Math.sin(x / 70 + t * 9) * 14 * (1 - t) : 0);
        m.lineTo(L, tepi);
        m.fill();
      };
      if (t < 1) bidang(warnaLama[kunci], 0);
      bidang(warnaKini[kunci], T);
    };
    ctx.clearRect(0, 0, L, T);
    celup(stok.kain[f], isi('--kain'), 0.16 * gelap(warnaKini['--kain']) ** 2);
    celup(stok.benang[f], isi('--jahitan'), 0);

    const tetap = letak.tetap?.[f];
    if (tetap && stok.tetap?.[f]) ctx.drawImage(stok.tetap[f], ...tetap);

    let menjahit = false;
    Object.keys(waktuBordir).forEach((id) => { if (!bordir.includes(id)) delete waktuBordir[id]; });
    bordir.forEach((id) => {
      const img = stok[id]?.[f];
      const kotak = letak[id]?.[f];
      if (!img || !kotak) return;
      waktuBordir[id] ??= sekarang;
      const q = tenang ? 1 : Math.min(1, (sekarang - waktuBordir[id]) / LAMA_JAHIT);
      if (q < 1) menjahit = true;
      const [x, y, w, h] = kotak;
      const lebar = Math.ceil(w * Math.ceil(q * 12) / 12);
      ctx.drawImage(img, 0, 0, lebar, h, x, y, lebar, h);
    });
    if (t === 1) warnaLama = null;
    return t < 1 || menjahit;
  }

  lukis.muat = muat;
  lukis.tutup = () => { ditutup = true; };
  return lukis;
}
