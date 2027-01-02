import { useEffect, useState } from 'react';
import { IkonCek, IkonJarum } from '../atoms/ikon';

/** Petunjuk langkah yang menempel di atas formulir, nomornya sama dengan nomor bagiannya. Benang antar langkah terjahit saat bagiannya lengkap. */
export default function LangkahPesan({ langkah, maju }) {
  const [kini, setKini] = useState('');

  useEffect(() => {
    const pengamat = new IntersectionObserver((daftar) => {
      const masuk = daftar.find((d) => d.isIntersecting);
      if (masuk) setKini(masuk.target.id);
    }, { rootMargin: '-35% 0px -64% 0px' });
    document.querySelectorAll('.pesan-bagian').forEach((b) => pengamat.observe(b));
    return () => pengamat.disconnect();
  }, []);

  return (
    <nav aria-label={`Kelengkapan pesanan, ${Math.round(maju * 100)} persen`} className="langkah" data-kini={kini}>
      <ol>
        {langkah.map((l, i) => (
          <li key={l.id} data-lengkap={l.lengkap || undefined} data-salah={(!l.lengkap && l.salah) || undefined}>
            {i < langkah.length - 1 && (
              <span aria-hidden="true" className="langkah-sambung">
                <span />
                <span className="langkah-benang" data-lengkap={l.lengkap || undefined} />
                {l.lengkap && <IkonJarum className="langkah-jarum absolute text-slate-900" />}
              </span>
            )}
            <a href={`#${l.id}`} aria-current={kini === l.id ? 'step' : undefined}>
              <span className="langkah-kotak">{l.lengkap ? <IkonCek className="tombol-cek" /> : i + 1}</span>
              <span>{l.label}</span>
              <span className="sr-only">{l.lengkap ? 'lengkap' : l.id === 'bagian-logo' ? 'boleh dilewati' : 'belum lengkap'}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
