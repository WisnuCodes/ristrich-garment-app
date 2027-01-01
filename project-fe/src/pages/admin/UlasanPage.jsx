import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import AdminButton from '../../components/atoms/AdminButton';
import Badge from '../../components/atoms/Badge';
import Bintang, { ARTI } from '../../components/atoms/Bintang';
import { IkonSembunyi } from '../../components/atoms/ikon';
import { gayaKain } from '../../components/molecules/AdeganLacak';
import { TepiJahit } from '../../components/molecules/LabelJahit';
import PindahHalaman from '../../components/molecules/PindahHalaman';
import RingkasanUlasan from '../../components/molecules/RingkasanUlasan';
import TabSaring from '../../components/molecules/TabSaring';
import Tenunan, { anyamanKain } from '../../components/molecules/Tenunan';
import AdminLayout from '../../components/templates/AdminLayout';
import { useKabarBaru } from '../../hooks/useKabarBaru';
import { purnaJualService } from '../../services/purnaJualService';
import { bacaGalat, formatNumber, formatTanggal } from '../../utils/formatters';

const TAB = [['', 'Semua', 'semua'], ['perlu', 'Perlu dibalas', 'perlu'], ['dibalas', 'Sudah dibalas', 'dibalas'], ['sembunyi', 'Disembunyikan', 'sembunyi']];
const KOSONG = {
  '': 'Tidak ada ulasan di halaman ini.',
  perlu: 'Semua ulasan yang tampil sudah dibalas.',
  dibalas: 'Belum ada ulasan yang dibalas.',
  sembunyi: 'Tidak ada ulasan yang disembunyikan.',
};
const TANGGAL = { day: 'numeric', month: 'long', year: 'numeric' };

function KainBerlabel({ bahan, warna, children }) {
  return (
    <div className="ulas-kain" style={gayaKain(warna)}>
      <Tenunan anyaman={anyamanKain(bahan)} className="ulas-tenun" />
      <div className="ulas-label"><TepiJahit />{children}</div>
    </div>
  );
}

function BarisUlasan({ ulasan, urutan, onBerubah }) {
  const [balasan, setBalasan] = useState(null);
  const [proses, setProses] = useState(null);
  const [galat, setGalat] = useState(null);
  const tulis = balasan !== null;

  const simpan = async (jenis, data) => {
    setProses(jenis);
    setGalat(null);
    try {
      const res = await purnaJualService.ubahUlasan(ulasan.id, data);
      onBerubah(res.data);
      if (jenis === 'balas') setBalasan(null);
    } catch (err) {
      setGalat(Object.values(bacaGalat(err))[0]);
    }
    setProses(null);
  };

  return (
    <li data-sembunyi={!ulasan.tampil || undefined} style={{ '--i': urutan }}>
      <KainBerlabel bahan={ulasan.jenis_bahan} warna={ulasan.warna_kain}>
        <Bintang nilai={ulasan.nilai} ukuran={28} />
        <p className="text-lg font-bold">{ARTI[ulasan.nilai]}</p>
      </KainBerlabel>

      <div className="ulas-teks min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <p className="text-base font-semibold text-slate-950 [overflow-wrap:anywhere]">{ulasan.nama_tampil}</p>
          <Badge variant={ulasan.tampil ? 'success' : 'default'} ikon={ulasan.tampil ? undefined : IkonSembunyi}>{ulasan.tampil ? 'Tampil di situs' : 'Disembunyikan'}</Badge>
        </div>
        <p className="mt-0.5 text-sm text-slate-600 [overflow-wrap:anywhere]">
          {ulasan.kategori_pakaian}, {formatNumber(ulasan.total_pcs)} pcs. Ditulis {formatTanggal(ulasan.created_at, TANGGAL)}.
        </p>
        <p className="mt-3 max-w-[46rem] whitespace-pre-line text-xl font-medium leading-8 text-slate-950 [overflow-wrap:anywhere]">{ulasan.isi}</p>
        <p className="mt-3 text-sm text-slate-600 [overflow-wrap:anywhere]">
          Akun <Link to={`/admin/chat?pelanggan=${ulasan.pelanggan_id}`} className="font-semibold text-slate-950 underline decoration-slate-400 underline-offset-4 hover:decoration-slate-950">{ulasan.pelanggan || 'Pelanggan'}</Link>, pesanan <Link to={`/admin/pesanan?cari=${ulasan.kode_resi}`} className="font-mono font-semibold text-slate-950 underline decoration-slate-400 underline-offset-4 hover:decoration-slate-950">{ulasan.kode_resi}</Link>
        </p>

        {(tulis || ulasan.balasan) && (
          <div className="ulas-balasan" data-tulis={tulis || undefined}>
            <TepiJahit />
            {tulis ? (
              <form onSubmit={(e) => { e.preventDefault(); simpan('balas', { balasan: balasan.trim() || null }); }}>
                <label className="block text-sm font-semibold">
                  Balasan CV Ristrich Garment
                  <textarea autoFocus rows={3} maxLength={1000} value={balasan} onChange={(e) => setBalasan(e.target.value)} className="mt-1.5 block w-full rounded-lg border border-slate-500 bg-white px-3 py-2 text-base font-normal text-slate-900" />
                </label>
                <p className="mt-1.5 text-[13px] text-slate-700">Tampil di situs dan masuk ke notifikasi pelanggan.{ulasan.balasan && ' Kosongkan untuk menghapus balasan.'}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <AdminButton compact type="submit" variant="primary" loading={proses === 'balas'} disabled={Boolean(proses) || (!ulasan.balasan && !balasan.trim())}>Simpan balasan</AdminButton>
                  <AdminButton compact disabled={Boolean(proses)} onClick={() => { setBalasan(null); setGalat(null); }}>Batal</AdminButton>
                </div>
              </form>
            ) : (
              <>
                <p className="text-sm font-semibold">Balasan CV Ristrich Garment</p>
                <p className="mt-1 whitespace-pre-line text-base leading-7 text-slate-800 [overflow-wrap:anywhere]">{ulasan.balasan}</p>
              </>
            )}
          </div>
        )}

        {!tulis && (
          <div className="mt-4 flex flex-wrap gap-2">
            <AdminButton compact variant={ulasan.balasan || !ulasan.tampil ? 'secondary' : 'primary'} disabled={Boolean(proses)} onClick={() => setBalasan(ulasan.balasan || '')}>{ulasan.balasan ? 'Ubah balasan' : 'Balas'}</AdminButton>
            <AdminButton compact variant="subtle" loading={proses === 'tampil'} onClick={() => simpan('tampil', { tampil: !ulasan.tampil })}>
              {ulasan.tampil ? 'Sembunyikan' : 'Tampilkan'}
            </AdminButton>
          </div>
        )}
        {galat && <p role="alert" className="mt-2 text-sm font-semibold text-rose-800">{galat}</p>}
      </div>
    </li>
  );
}

export default function UlasanPage() {
  const [filter, setFilter] = useState({ saring: '', page: 1 });
  const [hasil, setHasil] = useState(null);
  const [gagal, setGagal] = useState(false);
  const permintaan = useRef(0);

  const ambil = useCallback(async (pasang) => {
    const nomor = ++permintaan.current;
    try {
      const baru = await purnaJualService.daftarUlasan(filter);
      if (nomor !== permintaan.current) return;
      setHasil((lama) => pasang({ ...baru, ...filter }, lama));
      setGagal(false);
    } catch {
      if (nomor === permintaan.current) setGagal(true);
    }
  }, [filter]);
  const muat = useCallback(() => ambil((baru) => baru), [ambil]);
  useEffect(() => { muat(); }, [muat]);
  useKabarBaru(muat);

  // Yang baru dibalas atau disembunyikan tetap di tempatnya sampai tab diganti. Hanya angkanya yang dihitung ulang.
  const berubah = (ulasan) => {
    setHasil((h) => ({ ...h, data: h.data.map((u) => (u.id === ulasan.id ? ulasan : u)) }));
    ambil((baru, lama) => ({ ...lama, meta: baru.meta }));
  };

  const meta = hasil?.meta;
  const tampil = meta?.sebaran.reduce((n, s) => n + s.jumlah, 0);
  const kosong = meta?.jumlah.semua === 0;

  return (
    <AdminLayout activeTab="ulasan" title="Ulasan">
      <div className="ulas">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">Ulasan pelanggan</h1>
          <p className="mt-1 text-base text-slate-700">Ulasan baru langsung tampil di <Link to="/ulasan" className="font-semibold text-slate-950 underline decoration-slate-400 underline-offset-4 hover:decoration-slate-950">halaman ulasan</Link>. Sembunyikan hanya jika isinya tidak pantas.</p>
        </header>

        {gagal && <p role="alert" className="mt-6 flex flex-wrap items-center gap-3 text-sm text-rose-800">Ulasan gagal dimuat. Periksa koneksi. <AdminButton compact onClick={muat}>Coba lagi</AdminButton></p>}
        {!hasil && !gagal && <div role="status"><span className="sr-only">Memuat ulasan...</span><div className="ulas-tunggu" /><div className="ulas-tunggu" /></div>}

        {kosong && (
          <div className="ulas-kosong">
            <KainBerlabel bahan="Drill" warna="Navy (#1E3A5F)"><Bintang nilai={0} ukuran={28} /><p className="text-lg font-bold">Belum dinilai</p></KainBerlabel>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Belum ada ulasan</h2>
              <p className="mt-2 max-w-prose text-base leading-7 text-slate-700">Pelanggan bisa menulisnya dari Pesanan Saya setelah pesanan selesai dan dikirim. Ulasan baru langsung muncul di halaman ini.</p>
            </div>
          </div>
        )}

        {hasil && !kosong && (
          <div className="ulas-susun mt-6">
            <section aria-label="Nilai di situs" className="ulas-ringkas">
              {tampil > 0 ? <RingkasanUlasan meta={{ ...meta, total: tampil }} /> : <p className="text-base text-slate-700">Tidak ada ulasan yang tampil di situs.</p>}
            </section>
            <section aria-label="Daftar ulasan" className="min-w-0">
              <TabSaring label="Saring ulasan" aktif={filter.saring} onPilih={(saring) => setFilter({ saring, page: 1 })}
                tab={TAB.map(([nilai, nama, kunci]) => ({ nilai, nama, jumlah: meta.jumlah[kunci], perlu: nilai === 'perlu' }))} />
              {hasil.data.length === 0 && <p className="py-8 text-base text-slate-700">{KOSONG[hasil.saring]}</p>}
              <ul key={`${hasil.saring}-${hasil.page}`} className="ulas-daftar">
                {hasil.data.map((u, i) => <BarisUlasan key={u.id} ulasan={u} urutan={i} onBerubah={berubah} />)}
              </ul>
              <PindahHalaman label="Halaman ulasan" page={filter.page} last={meta.last_page} onPage={(page) => setFilter({ ...filter, page })} />
            </section>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
