import { gayaKain } from './AdeganLacak';
import Tenunan, { anyamanKain } from './Tenunan';

/** Gambar pesanan dengan pita dari kain yang dipesan di tepinya. Tepi miringnya bersambung ke pesanan di bawahnya. */
export default function BentangPesanan({ bahan, warna = '#1e3a5f', children, ...lain }) {
  const kain = gayaKain(warna);
  const anyaman = anyamanKain(bahan);
  return (
    <div className="bentang" {...lain}>
      {children}
      <div aria-hidden="true" className="bentang-pita" style={{ '--jahitan': kain['--jahitan'] }}>
        <Tenunan anyaman={anyaman} warna={kain['--kain']} className="bentang-kain" />
        {kain['--kain-dua'] !== kain['--kain'] && <Tenunan anyaman={anyaman} warna={kain['--kain-dua']} className="bentang-kain bentang-kain-dua" />}
        {[0, 1].map((n) => <svg key={n} viewBox="0 0 100 100" preserveAspectRatio="none" className="bentang-jahit"><path d="M100 0 0 100" /></svg>)}
      </div>
    </div>
  );
}
