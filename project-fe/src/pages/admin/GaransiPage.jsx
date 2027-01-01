import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useMediaQuery from '@mui/material/useMediaQuery';
import AdminLayout from '../../components/templates/AdminLayout';
import AdminButton from '../../components/atoms/AdminButton';
import { IkonJarum, IkonPanahKiri } from '../../components/atoms/ikon';
import BajuTambal from '../../components/molecules/BajuTambal';
import FotoPribadi from '../../components/molecules/FotoPribadi';
import PindahHalaman from '../../components/molecules/PindahHalaman';
import { StatusKlaim } from '../../components/molecules/RincianKlaim';
import TabSaring from '../../components/molecules/TabSaring';
import VideoPribadi from '../../components/molecules/VideoPribadi';
import { useKabarBaru } from '../../hooks/useKabarBaru';
import { purnaJualService } from '../../services/purnaJualService';
import { bacaGalat, formatTanggal, waktuLalu } from '../../utils/formatters';

const MENUNGGU = 'Menunggu diperiksa';
const TAB = [['', 'Semua'], [MENUNGGU, 'Menunggu diperiksa'], ['Disetujui', 'Disetujui'], ['Selesai', 'Selesai'], ['Ditolak', 'Ditolak']];
const AKSI = {
  Disetujui: { tombol: 'Setujui klaim', varian: 'primary', petunjuk: 'Contoh: kirim 3 kemeja itu ke workshop, perbaikan sekitar 5 hari kerja.' },
  Ditolak: { tombol: 'Tolak klaim', varian: 'danger' },
  Selesai: { tombol: 'Tandai selesai', varian: 'primary', petunjuk: 'Boleh dikosongkan. Contoh: 3 kemeja pengganti sudah dikirim lewat JNE.' },
};
const ALUR = [
  [MENUNGGU, 'Klaim masuk', 'Pelanggan mengirim foto atau video dan jumlah pakaian yang bermasalah.'],
  ['Disetujui', 'Anda memeriksa', 'Setujui atau tolak dengan penjelasan. Pelanggan langsung dikabari.'],
  ['Selesai', 'Pakaian diperbaiki', 'Tandai selesai setelah pakaian diperbaiki atau diganti.'],
];

/** Perjalanan klaim pada satu benang. Yang ditolak berhenti di langkah kedua. */
function BenangKlaim({ klaim }) {
  const langkah = klaim.status === 'Ditolak' ? ['Diajukan', 'Ditolak'] : ['Diajukan', 'Disetujui', 'Selesai'];
  const kini = Math.max(0, langkah.indexOf(klaim.status));
  return (
    <ol className="klaim-benang" style={{ '--n': langkah.length, '--p': (kini + 1) / langkah.length }}>
      {langkah.map((nama, i) => (
        <li key={nama} data-nyala={i <= kini || undefined} aria-current={i === kini ? 'step' : undefined}>
          <span className="block font-semibold">{nama}</span>
          <span className="block text-[13px]">{i === 0 ? formatTanggal(klaim.created_at) : i === kini ? formatTanggal(klaim.updated_at) : i < kini ? '' : 'Belum'}</span>
        </li>
      ))}
      <li aria-hidden="true" role="presentation" className="klaim-jarum"><IkonJarum /></li>
    </ol>
  );
}

function IsiKlaim({ id, onBerubah }) {
  const [klaim, setKlaim] = useState(null);
  const [tanggapan, setTanggapan] = useState('');
  const [proses, setProses] = useState(null);
  const [galat, setGalat] = useState(null);
  const [ulang, setUlang] = useState(0);

  useEffect(() => {
    let aktif = true;
    purnaJualService.rincianGaransi(id)
      .then(({ data }) => aktif && setKlaim(data))
      .catch((err) => aktif && setGalat(err.response?.status === 404 ? 'Klaim ini tidak ditemukan.' : bacaGalat(err).umum));
    return () => { aktif = false; };
  }, [id, ulang]);

  const simpan = async (status) => {
    setProses(status);
    setGalat(null);
    try {
      const { data } = await purnaJualService.prosesGaransi(id, { status, tanggapan: tanggapan.trim() || null });
      setKlaim(data);
      setTanggapan('');
      onBerubah();
    } catch (err) {
      setGalat(Object.values(bacaGalat(err))[0]);
      // Klaimnya sudah diproses admin lain, jadi tombolnya harus mengikuti status terbaru.
      if (err.response?.status === 409) {
        setUlang((n) => n + 1);
        onBerubah();
      }
    } finally {
      setProses(null);
    }
  };

  if (!klaim) {
    return galat
      ? <p role="alert" className="flex flex-wrap items-center gap-3 p-6 text-sm text-rose-800">{galat} <AdminButton compact onClick={() => { setGalat(null); setUlang(ulang + 1); }}>Coba lagi</AdminButton></p>
      : <div role="status" className="klaim-tunggu"><span className="sr-only">Memuat klaim...</span><i /><i /><i /></div>;
  }

  const { pesanan, lanjutan } = klaim;
  return (
    <>
      <div className="klaim-isi">
        <section aria-label="Ringkasan klaim" className="klaim-atas">
          <BajuTambal kategori={pesanan.kategori_pakaian} warna={pesanan.warna_kain} status={klaim.status} gantungan className="klaim-panggung" />
          <div className="min-w-0 self-center">
            <StatusKlaim status={klaim.status} />
            <h2 className="mt-2 text-3xl font-bold leading-tight tracking-tight">{klaim.masalah}</h2>
            <p className="mt-1 text-base text-slate-700">{klaim.jumlah_pcs} dari {pesanan.total_pcs} pcs {pesanan.kategori_pakaian}</p>
            <div aria-hidden="true" className="klaim-bagian" style={{ '--b': klaim.jumlah_pcs / pesanan.total_pcs }}><i /></div>
            <dl className="klaim-data">
              <div><dt>Pelanggan</dt><dd><Link to={`/admin/chat?pelanggan=${pesanan.pelanggan_id}`}>{pesanan.pelanggan || 'Pelanggan'}</Link></dd></div>
              <div><dt>Nomor resi</dt><dd><Link to={`/admin/pesanan?cari=${pesanan.kode_resi}`} className="font-mono">{pesanan.kode_resi}</Link></dd></div>
            </dl>
          </div>
        </section>

        <section aria-labelledby="klaim-keterangan" className="mt-6">
          <h3 id="klaim-keterangan" className="text-base font-bold">Keterangan pelanggan</h3>
          <p className="mt-1 max-w-prose whitespace-pre-line text-base leading-7 text-slate-800 [overflow-wrap:anywhere]">{klaim.keterangan}</p>
          <ul className="klaim-bukti">
            {klaim.bukti.map((jenis, i) => {
              const url = `/garansi/${klaim.id}/foto/${i}`;
              return <li key={i} style={{ '--i': i }}>{jenis === 'video' ? <VideoPribadi url={url} className="h-full w-full" /> : <FotoPribadi url={url} alt={`foto bukti ${i + 1}`} className="h-full w-full" />}</li>;
            })}
          </ul>
        </section>

        <BenangKlaim key={klaim.status} klaim={klaim} />

        {klaim.tanggapan && (
          <section aria-labelledby="klaim-tanggapan" className="klaim-tanggapan">
            <h3 id="klaim-tanggapan" className="text-base font-bold">Tanggapan ke pelanggan</h3>
            <p className="mt-1 max-w-prose whitespace-pre-line text-[15px] leading-6 [overflow-wrap:anywhere]">{klaim.tanggapan}</p>
          </section>
        )}
      </div>

      {(lanjutan.length > 0 || galat) && (
        <div className="klaim-putusan">
          {lanjutan.length > 0 && (
            <label className="min-w-0 flex-1 text-sm font-semibold text-slate-900">
              {lanjutan.includes('Selesai') ? 'Catatan penutup' : 'Penjelasan untuk pelanggan'}
              <textarea
                rows={2}
                maxLength={1000}
                value={tanggapan}
                onChange={(e) => { setTanggapan(e.target.value); setGalat(null); }}
                placeholder={AKSI[lanjutan[0]].petunjuk}
                className="mt-1.5 block w-full rounded-lg border border-slate-500 bg-white px-3 py-2 text-sm font-normal text-slate-900 placeholder:text-slate-600"
              />
            </label>
          )}
          <div className="flex flex-wrap justify-end gap-2 empty:hidden">
            {[...lanjutan].reverse().map((s) => (
              <AdminButton key={s} variant={AKSI[s].varian} loading={proses === s} disabled={Boolean(proses)} onClick={() => simpan(s)}>{AKSI[s].tombol}</AdminButton>
            ))}
          </div>
          {galat && <p role="alert" className="w-full text-sm font-semibold text-rose-800">{galat}</p>}
        </div>
      )}
    </>
  );
}

function BelumAda() {
  return (
    <div className="klaim-kosong">
      <div className="max-w-xl">
        <h2 className="text-3xl font-bold tracking-tight">Belum ada klaim garansi</h2>
        <p className="mt-2 text-base leading-7 text-slate-700">Pelanggan bisa mengajukannya dari Pesanan Saya setelah pesanan selesai dan dikirim. Klaim baru langsung muncul di halaman ini.</p>
      </div>
      <ol className="klaim-alur">
        {ALUR.map(([status, judul, isi], i) => (
          <li key={status} style={{ '--i': i }}>
            <BajuTambal kategori="Kemeja" warna="Navy" status={status} gantungan />
            <h3 className="mt-4 text-lg font-bold">{i + 1}. {judul}</h3>
            <p className="mt-1 text-sm leading-6 text-slate-700">{isi}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function GaransiPage() {
  const [params, setParams] = useSearchParams();
  const buka = Number(params.get('buka')) || null;
  const lebar = useMediaQuery('(min-width: 1024px)', { noSsr: true });
  const [filter, setFilter] = useState({ status: '', page: 1 });
  const [hasil, setHasil] = useState(null);
  const [gagal, setGagal] = useState(false);
  const permintaan = useRef(0);

  const muat = useCallback(async () => {
    const nomor = ++permintaan.current;
    try {
      const baru = await purnaJualService.daftarGaransi(filter);
      if (nomor !== permintaan.current) return;
      setHasil(baru);
      setGagal(false);
    } catch {
      if (nomor === permintaan.current) setGagal(true);
    }
  }, [filter]);
  useEffect(() => { muat(); }, [muat]);
  useKabarBaru(muat);

  const daftar = hasil?.data;
  const jumlah = hasil?.jumlah || {};
  const semua = Object.values(jumlah).reduce((n, v) => n + v, 0);
  const kosong = hasil && semua === 0;
  // Di layar lebar panel kanan tidak dibiarkan kosong: klaim yang perlu diperiksa dibuka lebih dulu.
  const aktif = buka || (lebar && daftar ? (daftar.find((k) => k.status === MENUNGGU) || daftar[0])?.id : null);

  // Klaim yang terbuka sendiri dikunci di alamat sebelum statusnya berubah, supaya tidak berpindah begitu daftarnya dimuat ulang.
  const berubah = () => {
    if (!buka) setParams({ buka: aktif }, { replace: true });
    muat();
  };

  return (
    <AdminLayout activeTab="garansi" title="Garansi">
      <div className="klaim" data-terbuka={buka ? true : undefined}>
        <header className="klaim-kepala">
          <h1 className="text-2xl font-bold tracking-tight">Klaim garansi</h1>
          <p className="mt-1 min-h-6 text-base text-slate-700">
            {hasil && !kosong && (jumlah[MENUNGGU] ? `${jumlah[MENUNGGU]} klaim menunggu diperiksa.` : 'Semua klaim sudah diperiksa.')}
          </p>
          {!kosong && (
            <div className="mt-2">
              <TabSaring label="Saring klaim" aktif={filter.status} onPilih={(status) => { setFilter({ status, page: 1 }); setParams({}, { replace: true }); }}
                tab={TAB.map(([nilai, nama]) => ({ nilai, nama, jumlah: hasil && (nilai ? jumlah[nilai] || 0 : semua), perlu: nilai === MENUNGGU }))} />
            </div>
          )}
        </header>

        {kosong ? <BelumAda /> : (
          <div className="klaim-meja">
            <section aria-label="Daftar klaim" className="klaim-sisi">
              {gagal && <p role="alert" className="flex flex-wrap items-center gap-3 p-4 text-sm text-rose-800">Klaim gagal dimuat. Periksa koneksi. <AdminButton compact onClick={muat}>Coba lagi</AdminButton></p>}
              {!hasil && !gagal && <div role="status" className="klaim-tunggu"><span className="sr-only">Memuat klaim...</span><i /><i /><i /></div>}
              {daftar?.length === 0 && <p className="p-4 text-sm text-slate-600">Tidak ada klaim dengan status ini.</p>}
              <ul key={filter.status} className="p-2">
                {daftar?.map((k, i) => (
                  <li key={k.id} className="klaim-baris" style={{ '--i': i }}>
                    <Link to={`/admin/garansi?buka=${k.id}`} replace={lebar} aria-current={k.id === aktif ? 'true' : undefined} className="chat-orang">
                      <BajuTambal kategori={k.pesanan.kategori_pakaian} warna={k.pesanan.warna_kain} status={k.status} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="truncate text-[15px] font-semibold">{k.masalah}</span>
                          <time dateTime={k.created_at} className="chat-orang-redup shrink-0 text-xs">{waktuLalu(k.created_at)}</time>
                        </span>
                        <span className="chat-orang-redup block truncate text-[13px]">{k.pesanan.pelanggan}, {k.jumlah_pcs} dari {k.pesanan.total_pcs} pcs</span>
                        <span className="mt-1 block"><StatusKlaim status={k.status} /></span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="px-4 pb-4"><PindahHalaman label="Halaman klaim" page={filter.page} last={hasil?.meta.last_page || 1} onPage={(page) => setFilter({ ...filter, page })} /></div>
            </section>

            <section aria-label="Rincian klaim" className="klaim-ruang">
              {buka && <Link to="/admin/garansi" className="klaim-kembali"><IkonPanahKiri /> Semua klaim</Link>}
              {aktif && <IsiKlaim key={aktif} id={aktif} onBerubah={berubah} />}
            </section>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
