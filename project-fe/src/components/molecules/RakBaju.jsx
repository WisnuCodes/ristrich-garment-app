import { useEffect, useRef, useState } from 'react';
import Busana from './Busana';

const GAYA = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'filter'];
const RASIO = 0.9;
const batasi = (n, maks) => Math.max(-maks, Math.min(maks, n));

/** SVG dengan gaya dari lembar CSS yang ditulis langsung di tiap bagian, supaya bisa dibaca sebagai gambar lepas. */
function jadiGambar(svg) {
  const salinan = svg.cloneNode(true);
  const tujuan = salinan.querySelectorAll('*');
  svg.querySelectorAll('*').forEach((el, i) => {
    const gaya = getComputedStyle(el);
    tujuan[i].setAttribute('style', GAYA.map((g) => `${g}:${gaya.getPropertyValue(g)}`).join(';'));
  });
  salinan.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  salinan.setAttribute('width', 720);
  salinan.setAttribute('height', 800);
  const gambar = new Image();
  gambar.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(salinan))}`;
  return gambar.decode().then(() => gambar);
}

/** Satu gambar dalam beberapa ukuran, terang dan redup. Mengecilkan gambar besar di tiap bingkai lambat dan bergerigi. */
function cetak(gambar, tinggi) {
  return [1, 2, 4, 8, 16].map((bagi) => {
    const h = Math.max(8, Math.ceil(tinggi / bagi));
    const [terang, redup] = [0, 1].map((gelap) => {
      const c = document.createElement('canvas');
      c.width = Math.ceil(h * RASIO);
      c.height = h;
      const k = c.getContext('2d');
      k.imageSmoothingQuality = 'high';
      k.drawImage(gambar, 0, 0, c.width, h);
      if (gelap) {
        k.globalCompositeOperation = 'source-atop';
        k.fillStyle = 'rgb(2 6 23 / 0.13)';
        k.fillRect(0, 0, c.width, h);
      }
      return c;
    });
    return { h, terang, redup };
  });
}

/** Mesin rak: tiap baju adalah bandul yang ditarik ke tempatnya. Berhenti menggambar begitu semuanya diam. */
function buatRak(kanvas) {
  const k = kanvas.getContext('2d');
  const diam = window.matchMedia('(prefers-reduced-motion: reduce)');
  const baju = [];
  let [lebar, tinggi, dpr, jumlah, baris, tinggiRel] = [0, 0, 1, 0, 1, 0];
  let [asal, cetakan, bingkai, lalu, kursor, tunjuk] = [null, null, 0, 0, null, -1];

  const letak = (i) => {
    const b = Math.floor((i * baris) / jumlah);
    const awal = Math.ceil((b * jumlah) / baris);
    const isi = Math.ceil(((b + 1) * jumlah) / baris) - awal;
    return { b, kolom: i - awal, jarak: lebar / isi, x: ((i - awal + 0.5) / isi) * lebar };
  };

  const cariTunjuk = () => {
    if (!kursor || !jumlah) return -1;
    const b = Math.min(baris - 1, Math.max(0, Math.floor(kursor.y / (tinggi / baris))));
    const awal = Math.ceil((b * jumlah) / baris);
    const isi = Math.ceil(((b + 1) * jumlah) / baris) - awal;
    return awal + Math.min(isi - 1, Math.max(0, Math.floor((kursor.x / lebar) * isi)));
  };

  const gambarBaju = (o, sorot) => {
    const h = tinggi * 0.96 * o.s;
    const w = h * RASIO;
    if (o.x < -w || o.x > lebar + w) return;
    const c = [...cetakan].reverse().find((m) => m.h >= h * dpr) || cetakan[0];
    const cos = Math.cos(o.putar);
    k.save();
    k.translate(o.x, o.y);
    k.rotate(o.a);
    k.transform(cos, Math.sin(o.putar) * -0.16, 0, 1, 0, 0);
    k.drawImage(sorot ? c.terang : c.redup, -w * 0.5, 0, w, h);
    k.restore();
  };

  const lukis = () => {
    k.setTransform(dpr, 0, 0, dpr, 0, 0);
    k.clearRect(0, 0, lebar, tinggi);
    k.fillStyle = '#0f172a';
    const tebal = 2 + 6 / baris;
    for (let b = 0; b < baris; b += 1) k.fillRect(0, b * tinggiRel, lebar, tebal);
    if (!cetakan) return;
    baju.forEach((o, i) => i !== tunjuk && gambarBaju(o, baris > 4));
    if (baju[tunjuk]) gambarBaju(baju[tunjuk], true);
  };

  const langkah = (waktu) => {
    const dt = Math.min(0.032, (waktu - lalu) / 1000 || 0.016);
    lalu = waktu;
    const langsung = diam.matches;
    const ke = (laju) => (langsung ? 1 : 1 - Math.exp(-laju * dt));
    let bergerak = false;
    tunjuk = langsung ? -1 : cariTunjuk();
    tinggiRel += (tinggi / baris - tinggiRel) * ke(7);
    const lebarBaju = (tinggi * 0.96 * RASIO) / baris;
    const serong = Math.max(0, 1.02 - baris * 0.2);

    baju.forEach((o, i) => {
      const keluar = i >= jumlah;
      const t = keluar ? null : letak(i);
      let x = keluar ? lebar + tinggi : t.x;
      let s = 1 / baris;
      let putar = serong;
      if (!keluar && tunjuk >= 0 && letak(tunjuk).b === t.b) {
        const d = i - tunjuk;
        if (d === 0) {
          putar = 0;
          if (baris > 2) s *= 1.35;
        } else {
          x += Math.sign(d) * Math.max(0, lebarBaju * (baris > 2 ? 0.95 : 0.72) - t.jarak) * Math.exp(-(Math.abs(d) - 1) / 2.6);
        }
      }
      if (o.tunda > 0 && !langsung) {
        o.tunda -= dt;
        bergerak = true;
        return;
      }
      const lama = o.x;
      o.x += (x - o.x) * ke(6.5);
      o.y += ((keluar ? o.b : t.b) * (tinggi / baris) - o.y) * ke(7);
      o.s += (s - o.s) * ke(9);
      o.putar += (putar - o.putar) * ke(9);
      if (!keluar) o.b = t.b;
      if (langsung) {
        o.a = 0;
        o.va = 0;
        return;
      }
      // Bagian bawah baju tertinggal saat gantungannya meluncur.
      const tertinggal = batasi((o.x - lama) / dt / 5200, 0.3);
      o.va += ((tertinggal - o.a) * 62 - o.va * 3.4) * dt;
      o.a = batasi(o.a + o.va * dt, 0.5);
      if (Math.abs(x - o.x) > 0.3 || Math.abs(o.va) > 0.004 || Math.abs(o.a) > 0.002 || Math.abs(putar - o.putar) > 0.004 || Math.abs(s - o.s) > 0.001) bergerak = true;
    });
    if (!langsung) for (let i = baju.length - 1; i >= jumlah && baju[i].x > lebar + tinggi * 0.5; i -= 1) baju.pop();
    else baju.length = jumlah;
    lukis();
    bingkai = bergerak ? requestAnimationFrame(langkah) : 0;
  };
  const jalan = () => {
    if (bingkai || !lebar) return;
    lalu = performance.now();
    bingkai = requestAnimationFrame(langkah);
  };

  const susun = () => {
    if (!lebar || !jumlah) return;
    // Pesanan besar mendapat lebih banyak baju per rel, supaya bajunya mengisi rak dan tidak menjadi titik.
    baris = Math.ceil(jumlah / Math.max(lebar < 768 ? 13 : 25, jumlah > 200 ? Math.round(Math.sqrt((jumlah * lebar) / tinggi)) : 0));
    for (let i = baju.length; i < jumlah; i += 1) {
      const { b, kolom } = letak(i);
      baju.push({ x: lebar + tinggi * 0.5, y: b * (tinggi / baris), b, s: 1 / baris, putar: 0, a: 0, va: 0, tunda: Math.min(1, kolom * 0.018) + (b % 8) * 0.05 });
    }
    jalan();
  };

  return {
    jumlah(n) { jumlah = n; susun(); },
    ukuran(w, h) {
      if (!w || !h) return;
      const pertama = !lebar;
      [lebar, tinggi, dpr] = [w, h, Math.min(2, window.devicePixelRatio || 1)];
      kanvas.width = Math.round(w * dpr);
      kanvas.height = Math.round(h * dpr);
      if (asal) cetakan = cetak(asal, tinggi * dpr);
      susun();
      if (pertama) tinggiRel = tinggi / baris;
      lukis();
    },
    gambar(img) {
      asal = img;
      if (tinggi) cetakan = cetak(img, tinggi * dpr);
      lukis();
      jalan();
    },
    sentuh(x, y, waktu) {
      if (diam.matches) return;
      if (kursor && waktu > kursor.waktu) {
        const laju = batasi((x - kursor.x) / (waktu - kursor.waktu), 4);
        const tinggiBaju = (tinggi * 0.96) / baris;
        const [kiri, kanan] = [Math.min(x, kursor.x), Math.max(x, kursor.x)];
        baju.forEach((o, i) => {
          if (i >= jumlah || y < o.y || y > o.y + tinggiBaju) return;
          const jauh = Math.max(kiri - o.x, o.x - kanan, 0) / (tinggiBaju * RASIO * 0.5);
          // Mendorong ujung bawah lebih berasa daripada dekat gantungan.
          if (jauh < 1) o.va = batasi(o.va - laju * (1 - jauh) * (0.35 + (y - o.y) / tinggiBaju) * 0.9, 5);
        });
      }
      kursor = { x, y, waktu };
      jalan();
    },
    lepas() { kursor = null; jalan(); },
    berhenti() { cancelAnimationFrame(bingkai); bingkai = 0; lebar = 0; },
  };
}

/** Rel gantungan berisi `jumlah` baju. Kursor atau jari mendorong baju dan membuka yang ditunjuk. */
export default function RakBaju({ jumlah, jenis, warna, tambahan, logo, onMain }) {
  const wadah = useRef(null);
  const kanvas = useRef(null);
  const asal = useRef(null);
  const rak = useRef(null);
  const kunci = [jenis, warna, tambahan, logo].join();

  useEffect(() => {
    const mesin = buatRak(kanvas.current);
    rak.current = mesin;
    const pengamat = new ResizeObserver(([e]) => mesin.ukuran(e.contentRect.width, e.contentRect.height));
    pengamat.observe(wadah.current);
    return () => {
      pengamat.disconnect();
      mesin.berhenti();
    };
  }, []);

  useEffect(() => { rak.current.jumlah(jumlah); }, [jumlah]);

  useEffect(() => {
    let batal = false;
    jadiGambar(asal.current.querySelector('svg')).then((g) => !batal && rak.current.gambar(g)).catch(() => {});
    return () => { batal = true; };
  }, [kunci]);

  const gerak = (e) => {
    const kotak = kanvas.current.getBoundingClientRect();
    rak.current.sentuh(e.clientX - kotak.left, e.clientY - kotak.top, e.timeStamp);
  };
  const lepas = () => {
    rak.current.lepas();
    onMain?.(false);
  };

  return (
    <div ref={wadah} aria-hidden="true" className="rak" onPointerEnter={() => onMain?.(true)} onPointerMove={gerak} onPointerLeave={lepas} onPointerCancel={lepas}>
      <div key={kunci} ref={asal} className="rak-cetak">
        <Busana jenis={jenis} warna={warna} tambahan={tambahan} logo={logo} gantungan viewBox="20 0 360 400" />
      </div>
      <canvas ref={kanvas} className="absolute inset-0 h-full w-full" />
    </div>
  );
}

/** Rak yang bajunya baru meluncur masuk saat bagiannya terlihat. */
export function RakMasuk({ jumlah, ...props }) {
  const wadah = useRef(null);
  const [terlihat, setTerlihat] = useState(false);

  useEffect(() => {
    const amati = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setTerlihat(true);
      amati.disconnect();
    }, { threshold: 0.35 });
    amati.observe(wadah.current);
    return () => amati.disconnect();
  }, []);

  return <div ref={wadah}><RakBaju jumlah={terlihat ? jumlah : 0} {...props} /></div>;
}
