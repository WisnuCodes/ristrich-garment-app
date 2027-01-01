import { formatRupiah } from '../../constants/orderOptions';
import { formatNumber, namaBulan } from '../../utils/formatters';
import { IkonJarum } from '../atoms/ikon';

const ringkas = new Intl.NumberFormat('id-ID', { notation: 'compact', maximumFractionDigits: 1 });
const SERI = [['omzet', 'Omzet'], ['uang_masuk', 'Uang masuk']];

/** Jarak antar garis sumbu dibulatkan ke 1, 2, 2,5, atau 5 kali pangkat sepuluh. */
function langkahSumbu(maks) {
  const kasar = maks / 4;
  const pangkat = 10 ** Math.floor(Math.log10(kasar));
  return pangkat * [1, 2, 2.5, 5, 10].find((k) => k * pangkat >= kasar);
}

/**
 * Omzet dan uang masuk tiap bulan dalam satu tahun. Bulan yang belum tiba tetap punya tempat, dan jarum
 * di bawahnya berhenti di bulan terakhir. `pilih` dipegang halaman supaya baris tabelnya ikut menyala.
 */
export default function GrafikOmzet({ data, pilih, onPilih, children }) {
  const maks = Math.max(...data.flatMap((d) => [d.omzet, d.uang_masuk]));
  const langkah = maks > 0 ? langkahSumbu(maks) : 0;
  const garis = langkah && Math.ceil(maks / langkah);
  const puncak = data.reduce((a, d, i) => (d.omzet > data[a].omzet ? i : a), 0);
  const tampil = pilih ?? puncak;
  const baca = data[tampil];

  const tombol = (e) => {
    const geser = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!geser) return;
    e.preventDefault();
    onPilih(Math.min(data.length - 1, Math.max(0, tampil + (pilih === null ? 0 : geser))));
  };

  return (
    <div className="grafik">
      <div className="grafik-baca">
        {maks > 0 && (
          <p aria-live="polite" className="min-w-0 text-sm text-slate-700">
            <strong className="block text-lg font-semibold text-slate-950">{namaBulan(baca.bulan)}</strong>
            {pilih === null && baca.omzet ? 'Omzet tertinggi' : `${formatNumber(baca.pesanan)} pesanan, ${formatNumber(baca.pcs)} pcs`}
          </p>
        )}
        <dl className="grafik-nilai">
          {SERI.map(([kunci, nama]) => (
            <div key={kunci}>
              <dt><i aria-hidden="true" data-seri={kunci} />{nama}</dt>
              {maks > 0 && <dd>{formatRupiah(baca[kunci])}</dd>}
            </div>
          ))}
        </dl>
      </div>

      <div tabIndex={maks > 0 ? 0 : undefined} role="group" aria-label="Grafik omzet dan uang masuk per bulan. Tekan panah kiri atau kanan untuk membaca tiap bulan. Angka lengkapnya ada di tabel."
        onKeyDown={maks > 0 ? tombol : undefined} onBlur={() => onPilih(null)}
        onPointerLeave={(e) => e.pointerType === 'mouse' && onPilih(null)} className="grafik-lembar">
        <div aria-hidden="true" className="grafik-sumbu">
          {garis > 0 && Array.from({ length: garis + 1 }, (_, i) => (
            <span key={i} style={{ bottom: `${(i / garis) * 100}%` }}>{ringkas.format(i * langkah)}</span>
          ))}
        </div>
        <div aria-hidden="true" className="grafik-bidang">
          {Array.from({ length: 12 }, (_, i) => {
            const d = data[i];
            const sorot = d && maks > 0 ? () => onPilih(i) : undefined;
            const nama = namaBulan(`${data[0].bulan.slice(0, 5)}${String(i + 1).padStart(2, '0')}`, 'short');
            return (
              <div key={i} className="grafik-bulan" data-pilih={i === pilih || undefined} data-nanti={!d || undefined} style={{ '--i': i }} onPointerEnter={sorot} onPointerDown={sorot}>
                <div className="grafik-batang">
                  {d && SERI.map(([kunci]) => <i key={kunci} data-seri={kunci} style={{ height: d[kunci] ? `max(2px, ${(d[kunci] / (langkah * garis)) * 100}%)` : 0 }} />)}
                </div>
                <span>{nama[0]}<span className="grafik-sisa">{nama.slice(1)}</span></span>
              </div>
            );
          })}
          <div className="grafik-benang" style={{ '--p': data.length / 12 }}><span><IkonJarum /></span></div>
        </div>
        {children && <div className="grafik-pesan">{children}</div>}
      </div>
    </div>
  );
}
