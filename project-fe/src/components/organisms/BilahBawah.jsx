import { useEffect, useLayoutEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { IkonBeranda, IkonKaos, IkonMenu, IkonNota, IkonPaket, IkonTutup } from '../atoms/ikon';

// Tiap halaman memasang bilah baru. Letak terakhir disimpan supaya jahitannya bergeser dari tombol sebelumnya.
let letak = -1;

/** Navigasi bawah di HP. Menyingkir saat halaman digulir turun, kembali saat digulir naik. */
export default function BilahBawah({ utama, masuk, terbuka, saatMenu }) {
  const bilah = useRef(null);
  const { pathname } = useLocation();
  const tautan = [
    { label: 'Beranda', path: '/', Ikon: IkonBeranda },
    { label: 'Produk', path: '/layanan', Ikon: IkonKaos },
    { label: utama.singkat, path: utama.path, Ikon: utama.Ikon, utama: true },
    masuk ? { label: 'Pesanan', path: '/riwayat', Ikon: IkonNota } : { label: 'Lacak', path: '/lacak', Ikon: IkonPaket },
  ];
  const aktif = tautan.findIndex(({ path }) => (path === '/' ? pathname === '/' : pathname.startsWith(path)));

  useLayoutEffect(() => {
    const ke = aktif < 0 || tautan[aktif].utama ? -1 : aktif;
    const garis = bilah.current.querySelector('.jahitan-geser');
    const pasang = (i) => {
      garis.style.setProperty('--geser-awal', `calc(${Math.max(i, 0) * 20 + 10}% - ${i < 0 ? 0 : 1.25}rem)`);
      garis.style.setProperty('--geser-akhir', `calc(${Math.max(i, 0) * 20 + 10}% + ${i < 0 ? 0 : 1.25}rem)`);
    };
    pasang(letak);
    garis.getBoundingClientRect();
    garis.dataset.arah = ke < letak ? 'kiri' : 'kanan';
    pasang(ke);
    letak = ke;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aktif, masuk]);

  useEffect(() => {
    let lama = window.scrollY;
    const gulir = () => {
      const kini = window.scrollY;
      if (Math.abs(kini - lama) < 8) return;
      const habis = kini + window.innerHeight > document.documentElement.scrollHeight - 48;
      bilah.current.toggleAttribute('data-turun', kini > lama && kini > 120 && !habis);
      lama = kini;
    };
    window.addEventListener('scroll', gulir, { passive: true });
    return () => window.removeEventListener('scroll', gulir);
  }, []);

  return (
    <nav ref={bilah} aria-label="Navigasi bawah" className="bilah">
      <span aria-hidden="true" className="bilah-jahitan jahitan-geser" />
      {tautan.map(({ label, path, Ikon, utama: menonjol }, i) => (
        <Link key={path} to={path} className="bilah-tombol" data-utama={menonjol} aria-current={i === aktif ? 'page' : undefined}>
          <span className="bilah-ikon"><Ikon aria-hidden="true" /></span>{label}
        </Link>
      ))}
      <button type="button" className="bilah-tombol" aria-expanded={terbuka} aria-controls="site-menu" onClick={saatMenu}>
        <span className="bilah-ikon">{terbuka ? <IkonTutup aria-hidden="true" /> : <IkonMenu aria-hidden="true" />}</span>{terbuka ? 'Tutup' : 'Menu'}
      </button>
    </nav>
  );
}
