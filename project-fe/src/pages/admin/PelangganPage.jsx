import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useMediaQuery from '@mui/material/useMediaQuery';
import AdminButton from '../../components/atoms/AdminButton';
import Inisial from '../../components/atoms/Inisial';
import RupiahBergerak from '../../components/atoms/RupiahBergerak';
import { IkonCari, IkonChat, IkonHapus, IkonOrangTambah, IkonPanahKiri, IkonUbah, jenisProduk } from '../../components/atoms/ikon';
import Busana from '../../components/molecules/Busana';
import KainBerlabel from '../../components/molecules/KainBerlabel';
import ModalConfirm from '../../components/molecules/ModalConfirm';
import PindahHalaman from '../../components/molecules/PindahHalaman';
import StatusBadge from '../../components/molecules/StatusBadge';
import PelangganDialog from '../../components/organisms/PelangganDialog';
import AdminLayout from '../../components/templates/AdminLayout';
import { useKabarBaru } from '../../hooks/useKabarBaru';
import { pesananService } from '../../services/pesananService';
import { beriTahu } from '../../stores/kabarStore';
import { bacaGalat, formatNumber, formatTanggal } from '../../utils/formatters';

const TANGGAL = { day: 'numeric', month: 'long', year: 'numeric' };
const TAMPIL = 12;
const nomorWa = (telepon) => telepon.replace(/\D/g, '').replace(/^0/, '62');

const RelKosong = () => (
  <div aria-hidden="true" className="gantungan-kosong">
    {[0, 1, 2].map((i) => <Busana key={i} gantungan viewBox="130 -12 140 80" style={{ '--i': i }} />)}
  </div>
);

function GantunganPesanan({ pesanan }) {
  const [semua, setSemua] = useState(false);
  return (
    <>
      <ul className="gantungan">
        {(semua ? pesanan : pesanan.slice(0, TAMPIL)).map((p, i) => (
          <li key={p.id} style={{ '--i': i % TAMPIL }} data-batal={p.status_pemesanan === 'Dibatalkan' || undefined}>
            <Link to={`/admin/pesanan?cari=${p.kode_resi}`}>
              <Busana jenis={jenisProduk(p.kategori_pakaian) || 'kaos'} warna={p.warna_kain} logo={false} gantungan viewBox="20 -12 360 412" />
              <span className="gantungan-resi">{p.kode_resi}</span>
              <span className="text-[15px] font-semibold leading-5 [overflow-wrap:anywhere]">{p.kategori_pakaian}</span>
              <span className="text-sm text-slate-600">{formatNumber(p.total_pcs)} pcs, {formatTanggal(p.created_at, { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              <StatusBadge status={p.status_pemesanan} />
            </Link>
          </li>
        ))}
      </ul>
      {!semua && pesanan.length > TAMPIL && <p className="mt-4"><AdminButton onClick={() => setSemua(true)}>Tampilkan semua {formatNumber(pesanan.length)} pesanan</AdminButton></p>}
    </>
  );
}

function IsiPelanggan({ id, versi, onUbah, onHapus }) {
  const [p, setP] = useState(null);
  const [galat, setGalat] = useState(null);

  const muat = useCallback(async () => {
    try {
      setP((await pesananService.getPelangganDetail(id)).data);
      setGalat(null);
    } catch (err) {
      setGalat(bacaGalat(err).umum);
    }
  }, [id]);
  useEffect(() => { muat(); }, [muat, versi]);
  useKabarBaru(muat);

  if (!p) return galat
    ? <p role="alert" className="flex flex-wrap items-center gap-3 p-6 text-sm text-rose-800">{galat} <AdminButton compact onClick={muat}>Coba lagi</AdminButton></p>
    : <div role="status" className="klaim-tunggu"><span className="sr-only">Memuat data pelanggan...</span><i /><i /><i /></div>;

  const pesanan = p.riwayat_pemesanan;
  const berjalan = pesanan.filter((o) => o.status_pemesanan !== 'Dibatalkan');
  const jumlah = (kunci) => berjalan.reduce((n, o) => n + (o.tagihan?.[kunci] || 0), 0);

  return (
    <>
      <div className="klaim-isi">
        <div className="pelanggan-label" style={{ '--jadi': pesanan.length ? 1 : 0 }}>
          <KainBerlabel bahan={pesanan[0]?.jenis_bahan} warna={pesanan[0]?.warna_kain || 'Abu-abu'}>
            <h2 className="text-2xl font-bold leading-8 tracking-tight [overflow-wrap:anywhere]">{p.name}</h2>
            <p className="text-sm text-slate-700">Terdaftar {formatTanggal(p.created_at, TANGGAL)}</p>
          </KainBerlabel>
        </div>

        <dl className="pelanggan-data">
          <div><dt>Email</dt><dd><a href={`mailto:${p.email}`}>{p.email}</a></dd></div>
          <div><dt>WhatsApp</dt><dd>{p.phone_number ? <a href={`https://wa.me/${nomorWa(p.phone_number)}`} target="_blank" rel="noopener noreferrer">{p.phone_number}</a> : 'Belum diisi'}</dd></div>
        </dl>

        {pesanan.length > 0 && (
          <dl className="pelanggan-angka">
            {[['Pesanan', p.total_pesanan, formatNumber], ['Pakaian dipesan', Number(p.total_pcs), (n) => `${formatNumber(n)} pcs`], ['Nilai pesanan', jumlah('harga_final')], ['Sisa tagihan', jumlah('sisa')]].map(([nama, nilai, format]) => (
              <div key={nama}><dt>{nama}</dt><dd><RupiahBergerak nilai={nilai} awal={0} format={format} /></dd></div>
            ))}
          </dl>
        )}

        <section aria-labelledby="pelanggan-pesanan" className="mt-8">
          <h3 id="pelanggan-pesanan" className="text-lg font-bold">Riwayat pesanan</h3>
          {pesanan.length > 0 ? <GantunganPesanan pesanan={pesanan} /> : (
            <>
              <RelKosong />
              <p className="mt-4 text-lg font-semibold">Belum pernah memesan</p>
              <p className="mt-1 max-w-prose text-base text-slate-700">Setelah pelanggan ini mengirim pesanan, bajunya tergantung di sini.</p>
            </>
          )}
        </section>
      </div>

      <div className="klaim-putusan">
        {pesanan.length > 0
          ? <p className="mr-auto self-center text-sm text-slate-600">Akun yang punya pesanan tidak bisa dihapus.</p>
          : <AdminButton variant="danger" onClick={() => onHapus(p)}><IkonHapus />Hapus</AdminButton>}
        <AdminButton onClick={() => onUbah(p)}><IkonUbah />Ubah data</AdminButton>
        <AdminButton as={Link} to={`/admin/chat?pelanggan=${p.id}`} variant="primary"><IkonChat />Kirim chat</AdminButton>
      </div>
    </>
  );
}

export default function PelangganPage() {
  const [params, setParams] = useSearchParams();
  const buka = Number(params.get('buka')) || null;
  const lebar = useMediaQuery('(min-width: 1024px)', { noSsr: true });
  const [filter, setFilter] = useState({ search: '', page: 1 });
  const [hasil, setHasil] = useState(null);
  const [gagal, setGagal] = useState(false);
  const [versi, setVersi] = useState(0);
  const [isian, setIsian] = useState(null);
  const [hapus, setHapus] = useState(null);
  const [menghapus, setMenghapus] = useState(false);
  const permintaan = useRef(0);

  const muat = useCallback(async () => {
    const nomor = ++permintaan.current;
    try {
      const baru = await pesananService.getPelanggan(filter);
      if (nomor !== permintaan.current) return;
      if (filter.page > baru.meta.last_page) {
        setFilter({ ...filter, page: baru.meta.last_page });
        return;
      }
      setHasil({ ...baru, ...filter });
      setGagal(false);
    } catch {
      if (nomor === permintaan.current) setGagal(true);
    }
  }, [filter]);
  useEffect(() => {
    const tunda = setTimeout(muat, filter.search ? 300 : 0);
    return () => clearTimeout(tunda);
  }, [muat, filter.search]);
  useKabarBaru(muat);

  const daftar = hasil?.data;
  const kosong = daftar?.length === 0 && !hasil.search;
  const aktif = buka || (lebar ? daftar?.[0]?.id : null);

  const saring = (baru) => {
    setFilter(baru);
    if (buka) setParams({}, { replace: true });
  };

  const tersimpan = ({ data, message }) => {
    beriTahu(message);
    if (!isian.id) setFilter({ search: '', page: 1 });
    else muat();
    setIsian(null);
    setVersi((v) => v + 1);
    setParams({ buka: data.id }, { replace: true });
  };

  const jalankanHapus = async () => {
    setMenghapus(true);
    try {
      await pesananService.deletePelanggan(hapus.id);
      beriTahu(`Akun ${hapus.name} dihapus.`);
      setParams({}, { replace: true });
      await muat();
    } catch (err) {
      beriTahu(bacaGalat(err).umum || 'Akun gagal dihapus.', true);
    }
    setMenghapus(false);
    setHapus(null);
  };

  return (
    <AdminLayout activeTab="pelanggan" title="Data pelanggan">
      <div className="klaim pelanggan" data-terbuka={buka ? true : undefined}>
        <header className="klaim-kepala">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 pb-4">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Data pelanggan</h1>
              <p className="mt-1 min-h-6 text-base text-slate-700">{hasil && !kosong && `${formatNumber(hasil.meta.total)} pelanggan ${hasil.search ? 'ditemukan' : 'terdaftar'}.`}</p>
            </div>
            <AdminButton variant="primary" onClick={() => setIsian({})}><IkonOrangTambah />Tambah pelanggan</AdminButton>
          </div>
        </header>

        {kosong ? (
          <div className="konten-kosong">
            <RelKosong />
            <h2 className="mt-8 text-3xl font-bold tracking-tight">Belum ada pelanggan</h2>
            <p className="mt-2 max-w-prose text-base leading-7 text-slate-700">Pelanggan muncul di sini setelah mendaftar di situs atau Anda tambahkan sendiri.</p>
          </div>
        ) : (
          <div className="klaim-meja">
            <section aria-label="Daftar pelanggan" className="klaim-sisi">
              <div className="pelanggan-cari">
                <IkonCari className="pointer-events-none absolute left-7 top-1/2 -translate-y-1/2 text-slate-600" />
                <input type="search" aria-label="Cari pelanggan" placeholder="Cari nama, email, atau nomor" value={filter.search} onChange={(e) => saring({ search: e.target.value, page: 1 })}
                  className="min-h-11 w-full rounded-lg border border-slate-500 bg-white pl-11 pr-3 text-sm text-slate-900 placeholder:text-slate-600" />
              </div>
              {gagal && <p role="alert" className="flex flex-wrap items-center gap-3 p-4 text-sm text-rose-800">Pelanggan gagal dimuat. Periksa koneksi. <AdminButton compact onClick={muat}>Coba lagi</AdminButton></p>}
              {!hasil && !gagal && <div role="status" className="klaim-tunggu"><span className="sr-only">Memuat pelanggan...</span><i /><i /><i /></div>}
              {daftar?.length === 0 && <p className="p-4 text-sm text-slate-700 [overflow-wrap:anywhere]">Tidak ada pelanggan yang cocok dengan “{hasil.search}”.</p>}
              <ul key={`${hasil?.search}-${hasil?.page}`} className="px-2 pb-2">
                {daftar?.map((c, i) => (
                  <li key={c.id} className="klaim-baris" style={{ '--i': i }}>
                    <Link to={`/admin/pelanggan?buka=${c.id}`} replace={lebar} aria-current={c.id === aktif ? 'true' : undefined} className="chat-orang">
                      <Inisial nama={c.name} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-semibold">{c.name}</span>
                        <span className="chat-orang-redup block truncate text-[13px]">{c.email}</span>
                      </span>
                      <span className="shrink-0 text-right">
                        <span className={c.pemesanan_count ? 'block text-sm font-semibold' : 'chat-orang-redup block text-[13px]'}>{c.pemesanan_count ? `${formatNumber(c.pemesanan_count)} pesanan` : 'Belum pesan'}</span>
                        {c.pemesanan_count > 0 && <span className="chat-orang-redup block text-[13px]">{formatNumber(c.total_pcs_dipesan)} pcs</span>}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="px-4 pb-4"><PindahHalaman label="Halaman pelanggan" page={filter.page} last={hasil?.meta.last_page || 1} onPage={(page) => saring({ ...filter, page })} /></div>
            </section>

            <section aria-label="Rincian pelanggan" className="klaim-ruang">
              {buka && <Link to="/admin/pelanggan" className="klaim-kembali"><IkonPanahKiri /> Semua pelanggan</Link>}
              {aktif && <IsiPelanggan key={aktif} id={aktif} versi={versi} onUbah={setIsian} onHapus={setHapus} />}
            </section>
          </div>
        )}
      </div>

      {isian && <PelangganDialog pelanggan={isian} onClose={() => setIsian(null)} onSaved={tersimpan} />}
      {hapus && (
        <ModalConfirm open title={`Hapus akun ${hapus.name}?`} message="Pelanggan ini tidak bisa masuk lagi, dan isi chatnya ikut terhapus."
          confirmText="Hapus akun" confirmVariant="danger" loading={menghapus} onClose={() => !menghapus && setHapus(null)} onConfirm={jalankanHapus} />
      )}
    </AdminLayout>
  );
}
