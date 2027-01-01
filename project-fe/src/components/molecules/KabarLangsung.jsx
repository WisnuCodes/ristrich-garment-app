import { useEffect, useState } from 'react';
import Kancing from '../atoms/Kancing';
import { formatDateIndo } from '../../utils/formatters';

const MENUNGGU_SAMBUNGAN = 4000;

function isiKabar({ data, terhubung, menunggu }) {
  if (data.status_pemesanan === 'Dibatalkan') return ['batal', 'Pesanan ini dibatalkan', 'Statusnya tidak akan berubah lagi.'];
  if (data.status_pemesanan === 'Selesai' && data.diterima_tanggal) {
    return ['tuntas', 'Pesanan ini sudah tuntas', `Produksi selesai dan pesanan sudah ${data.metode_pengiriman === 'ambil' ? 'diambil' : 'diterima'}. Tidak ada tahap lagi setelah ini.`];
  }
  if (terhubung) return ['langsung', 'Status diperbarui langsung', 'Begitu admin mencatat kemajuan pesanan, halaman ini berganti sendiri. Tidak perlu dimuat ulang.'];
  if (menunggu) return ['diam', 'Menyambungkan pembaruan langsung', 'Status di atas sudah yang terbaru saat halaman ini dibuka.'];
  return ['diam', 'Pembaruan langsung sedang terputus', 'Yang tampil adalah status terakhir yang kami terima. Cek ulang untuk memastikan.'];
}

/** Kain berjalan di bawah jarum selama pembaruan langsung tersambung, dan berhenti saat terputus atau pesanan tuntas. */
function KainBerjalan() {
  return (
    <svg viewBox="0 0 120 60" aria-hidden="true" className="kabar-kain">
      <rect width="120" height="60" rx="8" fill="#020617" />
      <path className="kabar-jahitan" d="M60 42H-12" stroke="#f59e0b" strokeWidth="3" strokeDasharray="8 6" />
      <path className="kabar-sisa" d="M68 42H120" stroke="#475569" strokeWidth="1.5" strokeDasharray="2 5" />
      <g className="kabar-jarum">
        <path d="M60 4V36L62 42 64 36V4Z" fill="#e2e8f0" />
        <path d="M62 27V32" stroke="#020617" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <path className="kabar-kaki" d="M54 0V30H50V38H58M70 0V30H74V38H66" fill="none" stroke="#94a3b8" strokeWidth="2.5" />
      <g className="kabar-kancing"><foreignObject x="44" y="14" width="32" height="32"><Kancing terpasang /></foreignObject></g>
    </svg>
  );
}

export default function KabarLangsung({ data, terhubung, baru, onCekUlang }) {
  const [menunggu, setMenunggu] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setMenunggu(false), MENUNGGU_SAMBUNGAN);
    return () => clearTimeout(t);
  }, []);
  const [keadaan, judul, teks] = isiKabar({ data, terhubung, menunggu });

  return (
    <div className="mx-auto max-w-7xl px-4 pb-4 pt-8 sm:px-6 lg:px-8 lg:pt-10">
      <div data-keadaan={keadaan} className="kabar">
        {baru && <span key={baru} aria-hidden="true" className="kabar-kilat" />}
        <KainBerjalan />
        <div aria-live="polite" className="relative min-w-0">
          <h3 className="font-display text-lg font-bold leading-snug tracking-tight lg:text-xl">{judul}</h3>
          <p className="mt-1 max-w-prose text-base leading-relaxed text-slate-700">{teks}</p>
        </div>
        <div className="kabar-waktu">
          <p className="text-sm text-slate-700">Terakhir diperbarui</p>
          <p className="mt-0.5 font-bold tabular-nums">{formatDateIndo(data.terakhir_diperbarui || data.tanggal_masuk)}</p>
          {judul.endsWith('terputus') && (
            <button type="button" onClick={onCekUlang} className="tombol tombol-secondary tombol-md mt-3">Cek ulang status</button>
          )}
        </div>
      </div>
    </div>
  );
}
