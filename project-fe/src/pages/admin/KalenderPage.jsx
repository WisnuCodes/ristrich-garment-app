import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { IkonSudutKanan, IkonSudutKiri, jenisProduk } from '../../components/atoms/ikon';
import AdminLayout from '../../components/templates/AdminLayout';
import AdminButton from '../../components/atoms/AdminButton';
import { gayaKain } from '../../components/molecules/AdeganLacak';
import Busana from '../../components/molecules/Busana';
import StatusBadge from '../../components/molecules/StatusBadge';
import { useKabarBaru } from '../../hooks/useKabarBaru';
import { pesananService } from '../../services/pesananService';
import { formatNumber, formatTanggal, hariJakarta, selisihHari } from '../../utils/formatters';

const HARI = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const MUAT = 3;
const tautan = (p) => `/admin/pesanan?cari=${p.kode_resi}`;
const geser = (bulan, n) => {
  const [tahun, b] = bulan.split('-').map(Number);
  return new Date(Date.UTC(tahun, b - 1 + n, 1)).toISOString().slice(0, 7);
};
const jumlahPcs = (daftar) => daftar.reduce((n, p) => n + p.total_pcs, 0);
const belum = (p) => p.status_pemesanan !== 'Selesai';
const keadaan = (p, hariIni) => (p.terlambat ? `Lewat ${selisihHari(p.target_selesai, hariIni)} hari` : belum(p) ? null : 'Selesai');

/** Minggu-minggu dalam sebulan, tiap minggu tujuh tanggal. Kotak di luar bulan berisi null. */
function susunMinggu(bulan) {
  const [tahun, b] = bulan.split('-').map(Number);
  const kosong = (new Date(Date.UTC(tahun, b - 1, 1)).getUTCDay() + 6) % 7;
  const jumlahHari = new Date(Date.UTC(tahun, b, 0)).getUTCDate();
  return Array.from({ length: Math.ceil((kosong + jumlahHari) / 7) }, (_, m) => Array.from({ length: 7 }, (__, h) => {
    const n = m * 7 + h - kosong + 1;
    return n > 0 && n <= jumlahHari ? `${bulan}-${String(n).padStart(2, '0')}` : null;
  }));
}

function Baju({ p, className }) {
  const jenis = jenisProduk(p.kategori_pakaian);
  return (
    <span aria-hidden="true" className={className} style={gayaKain(p.warna_kain)}>
      <Busana jenis={jenis} warna={p.warna_kain} gantungan={!jenis} logo={false} viewBox="30 20 340 380" />
    </span>
  );
}

function Kartu({ p, hariIni, urut }) {
  const tanda = keadaan(p, hariIni);
  return (
    <Link to={tautan(p)} title={`${p.kode_resi}, ${p.kategori_pakaian}, ${p.status_pemesanan}`} className="kalender-kartu" data-telat={p.terlambat || undefined} data-selesai={!belum(p) || undefined} style={{ '--i': urut }}>
      <Baju p={p} className="kalender-baju" />
      <span className="min-w-0">
        <span className="block truncate font-semibold">{p.pelanggan || 'Pelanggan'}</span>
        <span className="block truncate">{formatNumber(p.total_pcs)} pcs{tanda && <>, <b className="font-semibold">{tanda.toLowerCase()}</b></>}</span>
      </span>
      <span className="sr-only">, {p.kode_resi}, {p.status_pemesanan}</span>
    </Link>
  );
}

function Baris({ p, hariIni, target = false }) {
  return (
    <li className="kalender-baris">
      <Baju p={p} className="pesanan-baju" />
      <span className="min-w-0 flex-1">
        <strong className="block text-sm font-semibold [overflow-wrap:anywhere]">{p.pelanggan || 'Pelanggan'}, {formatNumber(p.total_pcs)} pcs</strong>
        <span className="block text-[13px] text-slate-600">{p.kategori_pakaian}</span>
        {p.terlambat && (
          <span className="block text-[13px] font-semibold text-rose-800">
            {keadaan(p, hariIni)}{target && `, target ${formatTanggal(p.target_selesai, { day: 'numeric', month: 'long' })}`}
          </span>
        )}
      </span>
      <StatusBadge status={p.status_pemesanan} />
      <AdminButton as={Link} to={tautan(p)} compact>Buka <span className="font-mono text-xs">{p.kode_resi}</span></AdminButton>
    </li>
  );
}

/** Satu bulan penuh. Kolom terakhir menjumlahkan pcs yang belum selesai, jadi minggu yang padat langsung terlihat. */
function BulanBesar({ minggu, perHari, hariIni, sibuk }) {
  const beban = minggu.map((hari) => jumlahPcs(hari.flatMap((t) => perHari[t] || []).filter(belum)));
  const puncak = Math.max(1, ...beban);
  let urut = 0;
  return (
    <table className="kalender-besar" aria-busy={sibuk || undefined} aria-label="Target selesai per hari">
      <thead>
        <tr>{HARI.map((h) => <th key={h} scope="col">{h}</th>)}<th scope="col">Beban minggu</th></tr>
      </thead>
      <tbody>
        {minggu.map((hari, m) => (
          <tr key={m}>
            {hari.map((t, h) => {
              if (!t) return <td key={h} data-luar />;
              const isi = perHari[t] || [];
              return (
                <td key={h} data-kini={t === hariIni || undefined} data-lewat={t < hariIni || undefined} data-libur={h === 6 || undefined} aria-current={t === hariIni ? 'date' : undefined}>
                  <time dateTime={t} aria-label={formatTanggal(t)} className="kalender-angka">{Number(t.slice(8))}</time>
                  {isi.slice(0, MUAT).map((p) => <Kartu key={p.id} p={p} hariIni={hariIni} urut={Math.min(urut++, 12)} />)}
                  {isi.length > MUAT && (
                    <details>
                      <summary>{isi.length - MUAT} lainnya</summary>
                      {isi.slice(MUAT).map((p) => <Kartu key={p.id} p={p} hariIni={hariIni} urut={0} />)}
                    </details>
                  )}
                </td>
              );
            })}
            <td className="kalender-beban" data-nol={!beban[m] || undefined}>
              <strong>{formatNumber(beban[m])}</strong> pcs
              <span aria-hidden="true"><i style={{ '--isi': beban[m] / puncak, '--i': m }} /></span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Layar sempit: bulan ringkas sebagai daftar isi, rincian pesanannya di bawah atau di sampingnya. */
function BulanKecil({ minggu, perHari, hariIni, sibuk, kosong }) {
  const daftar = useRef(null);
  const buka = (t) => {
    const el = daftar.current.querySelector(`[data-tanggal="${t}"]`);
    el.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    el.focus({ preventScroll: true });
  };
  return (
    <div className="kalender-kecil" aria-busy={sibuk || undefined}>
      <div className="kalender-mini">
        {HARI.map((h) => <abbr key={h} title={h}>{h.slice(0, 3)}</abbr>)}
        {minggu.flat().map((t, i) => {
          if (!t) return <span key={i} />;
          const isi = perHari[t] || [];
          const angka = <span className="kalender-angka">{Number(t.slice(8))}</span>;
          const kini = t === hariIni || undefined;
          if (!isi.length) return <span key={i} data-kini={kini}>{angka}</span>;
          return (
            <button key={i} type="button" data-kini={kini} data-telat={isi.some((p) => p.terlambat) || undefined} onClick={() => buka(t)} aria-label={`${formatTanggal(t)}, ${isi.length} pesanan`}>
              {angka}
              <span className="kalender-kain">{isi.slice(0, MUAT).map((p) => <i key={p.id} style={gayaKain(p.warna_kain)} />)}</span>
            </button>
          );
        })}
      </div>
      <ol ref={daftar} className="min-w-0 space-y-6">
        {Object.entries(perHari).map(([t, isi]) => (
          <li key={t}>
            <h3 data-tanggal={t} tabIndex={-1} className="kalender-tanggal">{formatTanggal(t, { weekday: 'long', day: 'numeric', month: 'long' })}{t === hariIni && ', hari ini'}</h3>
            <ul className="divide-y divide-slate-200">{isi.map((p) => <Baris key={p.id} p={p} hariIni={hariIni} />)}</ul>
          </li>
        ))}
        {kosong && <li className="text-sm text-slate-600">Tidak ada target di bulan ini.</li>}
      </ol>
    </div>
  );
}

/** Satu kalimat tentang isi bulan ini. */
function temuan(pesanan, namaBulan) {
  if (!pesanan.length) return `Belum ada target selesai di ${namaBulan}. Pesanan muncul di sini setelah dikonfirmasi.`;
  const sisa = pesanan.filter(belum);
  const beres = pesanan.length - sisa.length;
  return [
    sisa.length ? `${formatNumber(jumlahPcs(sisa))} pcs dari ${sisa.length} pesanan belum selesai.` : 'Semua target bulan ini sudah selesai.',
    sisa.length > 0 && beres > 0 && `${beres} pesanan sudah selesai.`,
  ].filter(Boolean).join(' ');
}

export default function KalenderPage() {
  const [params, setParams] = useSearchParams();
  const hariIni = hariJakarta();
  const bulanIni = hariIni.slice(0, 7);
  const diminta = params.get('bulan');
  const bulan = /^20\d{2}-(0[1-9]|1[0-2])$/.test(diminta || '') ? diminta : bulanIni;
  const [hasil, setHasil] = useState(null);
  const [gagal, setGagal] = useState(false);
  const [ulang, setUlang] = useState(0);
  const [arah, setArah] = useState(0);
  const segarkan = useCallback(() => setUlang((n) => n + 1), []);
  useKabarBaru(segarkan);

  useEffect(() => {
    let aktif = true;
    setGagal(false);
    pesananService.getKalender(bulan)
      .then((res) => aktif && setHasil({ bulan, ...res.data }))
      .catch(() => aktif && setGagal(true));
    return () => { aktif = false; };
  }, [bulan, ulang]);

  const data = hasil?.bulan === bulan ? hasil : null;
  const perHari = {};
  data?.pesanan.forEach((p) => { (perHari[p.target_selesai] ||= []).push(p); });

  const namaBulan = formatTanggal(`${bulan}-01`, { month: 'long', year: 'numeric' });
  const pindah = (tujuan) => {
    setArah(tujuan > bulan ? 1 : -1);
    setParams(tujuan === bulanIni ? {} : { bulan: tujuan }, { replace: true });
  };
  const isi = { minggu: susunMinggu(bulan), perHari, hariIni, sibuk: !data && !gagal };

  return (
    <AdminLayout activeTab="kalender" title="Kalender produksi">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight">Kalender produksi</h1>
          <p className="mt-1 min-h-6 text-base text-slate-700">{data ? temuan(data.pesanan, namaBulan) : !gagal && 'Memuat target selesai...'}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {bulan !== bulanIni && <AdminButton onClick={() => pindah(bulanIni)}>Bulan ini</AdminButton>}
          <div className="kalender-bulan">
            <button type="button" aria-label="Bulan sebelumnya" onClick={() => pindah(geser(bulan, -1))}><IkonSudutKiri /></button>
            <h2 aria-live="polite"><span key={bulan} style={{ '--arah': arah }}>{namaBulan}</span></h2>
            <button type="button" aria-label="Bulan berikutnya" onClick={() => pindah(geser(bulan, 1))}><IkonSudutKanan /></button>
          </div>
        </div>
      </header>

      {gagal && <p role="alert" className="mb-6 flex flex-wrap items-center gap-3 text-sm text-rose-800">Kalender gagal dimuat. Periksa koneksi, lalu coba lagi. <AdminButton compact onClick={segarkan}>Coba lagi</AdminButton></p>}

      {data?.terlambat.length > 0 && (
        <section className="admin-panel mb-6" aria-labelledby="judul-telat">
          <h2 id="judul-telat" className="pt-2 text-base font-semibold text-rose-800">{data.terlambat.length} pesanan lewat target</h2>
          <ul className="max-h-80 divide-y divide-slate-200 overflow-y-auto">
            {data.terlambat.map((p) => <Baris key={p.id} p={p} hariIni={hariIni} target />)}
          </ul>
        </section>
      )}

      <div className="kalender">
        <div key={bulan} className="kalender-lembar" style={{ '--arah': arah }}>
          <BulanBesar {...isi} />
          <BulanKecil {...isi} kosong={data?.pesanan.length === 0} />
        </div>
      </div>
    </AdminLayout>
  );
}
