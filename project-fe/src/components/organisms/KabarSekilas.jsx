import { useRef } from 'react';
import { createPortal } from 'react-dom';
import { IkonBerhasil, IkonGalat, IkonTutup } from '../atoms/ikon';
import IsiKabar, { LabelIkon } from '../molecules/IsiKabar';
import { useBukaKabar } from '../../hooks/useBukaKabar';
import { useAuthStore } from '../../stores/authStore';
import { useKabarStore } from '../../stores/kabarStore';

function Kartu({ kabar }) {
  const buang = useKabarStore((s) => s.buangSekilas);
  const buka = useBukaKabar();
  const kartu = useRef(null);

  const tutup = async () => {
    const el = kartu.current;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      await el.animate(
        [{ height: `${el.offsetHeight}px` }, { opacity: 0, transform: 'translateX(48px)', offset: 0.6 }, { height: 0, opacity: 0, paddingTop: 0, transform: 'translateX(48px)' }],
        { duration: 300, easing: 'ease-in', fill: 'forwards' },
      ).finished;
    }
    buang(kabar.kunci);
  };

  return (
    <li ref={kartu} role={kabar.galat ? 'alert' : 'status'} className="sekilas">
      <div className="sekilas-kartu" data-galat={kabar.galat || undefined}>
        {kabar.hasil ? (
          <div className="flex min-w-0 flex-1 items-center gap-3 py-3 pl-3">
            <LabelIkon ikon={kabar.galat ? IkonGalat : IkonBerhasil} className={kabar.galat ? 'kabar-label-galat' : 'kabar-label-sukses'} />
            <p className="min-w-0 flex-1 text-[15px] font-semibold leading-snug text-slate-950 [overflow-wrap:anywhere]">{kabar.judul}</p>
          </div>
        ) : (
          <button type="button" onClick={() => { tutup(); buka(kabar); }} className="sekilas-isi flex min-w-0 flex-1 items-start gap-3 py-3 pl-3 text-left">
            <IsiKabar kabar={kabar} ringkas />
          </button>
        )}
        <button type="button" onClick={tutup} aria-label="Tutup pemberitahuan" className="sekilas-tutup"><IkonTutup fontSize="small" /></button>
        {/* Benang ini sekaligus penghitung waktu, jadi ikut berhenti saat kartunya disentuh. Galat menunggu ditutup. */}
        {!kabar.galat && <span aria-hidden="true" className="sekilas-waktu" onAnimationEnd={tutup} />}
      </div>
    </li>
  );
}

/** Kabar yang baru masuk dan hasil tindakan, tampil sebentar di sudut kanan atas. */
export default function KabarSekilas() {
  const sekilas = useKabarStore((s) => s.sekilas);
  const admin = useAuthStore((s) => s.user?.role === 'admin');
  if (!sekilas.length) return null;
  // Dipasang di body saat ada isinya, supaya tetap terbaca pembaca layar ketika dialog sedang terbuka.
  return createPortal(
    <ul aria-label="Pemberitahuan" className={`sekilas-daftar ${admin ? 'admin-frame' : ''}`}>
      {sekilas.map((k) => <Kartu key={k.kunci} kabar={k} />)}
    </ul>,
    document.body,
  );
}
