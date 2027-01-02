import { useCallback, useEffect, useState } from 'react';
import { useSearchParams, useNavigate, useLocation, Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import Button from '../components/atoms/Button';
import Kata from '../components/atoms/Kata';
import { IkonFotoTambah, IkonGantungan, IkonMeteran } from '../components/atoms/ikon';
import OrderForm from '../components/organisms/OrderForm';
import Tenunan from '../components/molecules/Tenunan';
import PanggungPesan from '../components/organisms/PanggungPesan';
import Spinner from '../components/atoms/Spinner';
import { gayaKain } from '../components/molecules/AdeganLacak';
import { useProduk } from '../hooks/useProduk';
import { pesananService } from '../services/pesananService';
import { useAuthStore } from '../stores/authStore';
import { ambilDraf } from '../utils/draf';

const PERSIAPAN = [
  { Ikon: IkonGantungan, judul: 'Jenis pakaian dan bahan', isi: 'Kemeja PDH, kaos, polo, jaket, rompi, atau jersey. Bahannya dipilih dari daftar atau ditulis sendiri.' },
  { Ikon: IkonMeteran, judul: 'Jumlah per ukuran', isi: 'Dari S sampai 3XL. Ukuran boleh campur dalam satu pesanan.' },
  { Ikon: IkonFotoTambah, judul: 'Berkas desain', isi: 'JPG, PNG, PDF, atau ZIP sampai 10 MB. Foto sketsa di kertas juga diterima.' },
];

export default function PesanPage() {
  const [searchParams] = useSearchParams();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuthStore();
  const { items: produk, failed: gagalProduk, refresh } = useProduk();
  const ubah = searchParams.get('ubah');
  const idAwal = ubah || searchParams.get('ulang');
  const [pesananAwal, setPesananAwal] = useState(null);
  const [gagalAwal, setGagalAwal] = useState(null);

  const muatAwal = useCallback(() => {
    setPesananAwal(null);
    setGagalAwal(null);
    if (idAwal && isAuthenticated) {
      pesananService.getDetail(idAwal).then((res) => setPesananAwal(res.data)).catch((err) => setGagalAwal(err.response?.status || 'putus'));
    }
  }, [idAwal, isAuthenticated]);
  useEffect(muatAwal, [muatAwal]);

  const idDraf = isAuthenticated && !idAwal ? user?.id : null;
  // `isi` undefined selama dibaca. Tautan dengan pilihan lain hanya menawarkan drafnya, tidak menimpanya.
  const [draf, setDraf] = useState({});
  useEffect(() => {
    setDraf({});
    if (!idDraf) return undefined;
    let batal = false;
    ambilDraf(idDraf).then((isi) => {
      if (!batal) setDraf({ isi, dipakai: Boolean(isi) && (!window.location.search || isi.asal === window.location.search), putaran: 0 });
    });
    return () => { batal = true; };
  }, [idDraf]);
  // Yang dikosongkan tetap ditawarkan lagi, jadi salah tekan bisa dibatalkan.
  const gantiDraf = (isi) => {
    setDraf((d) => ({ isi: isi || d.isi, dipakai: !d.dipakai, putaran: d.putaran + 1 }));
    window.scrollTo({ top: 0 });
  };

  const failed = gagalProduk || gagalAwal;
  const awal = String(pesananAwal?.id) === idAwal ? pesananAwal : null;
  const judul = ubah ? 'Ubah pesanan' : idAwal ? 'Pesan lagi' : 'Pesan seragam';
  const redirect = encodeURIComponent(pathname + search);

  const handleSuccess = (pesananData) => {
    if (ubah) return navigate(`/riwayat?buka=${pesananData.id}`);
    navigate(`/sukses?resi=${encodeURIComponent(pesananData?.kode_resi || '')}`, { state: { id: pesananData?.id } });
  };

  const kepala = (
    <header className="pesan-judul">
      <Tenunan anyaman="drill" warna="#1e3a5f" className="pesan-judul-kain" />
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="pesan-judul-jahit"><path d="M0 100 100 0" /></svg>
      <h1 className="kata-muat font-display text-4xl font-bold leading-[1.1] tracking-tight lg:text-[3.5rem]"><Kata>{judul}</Kata></h1>
      {awal && <p className="mt-1 font-display text-xl font-bold tabular-nums">{awal.kode_resi}</p>}
      <p className="mt-3 max-w-prose text-base leading-relaxed">
        {ubah
          ? 'Ganti yang perlu, lalu simpan. Nomor pesanan tetap sama.'
          : idAwal
          ? 'Rincian pesanan lama sudah terisi. Perkiraan harga memakai tarif yang berlaku sekarang.'
          : 'Baju dan perkiraan harganya berubah setiap kali Anda mengganti pilihan.'}
      </p>
      {isAuthenticated && (
        <p className="mt-3 text-[15px] leading-6 text-slate-200 [overflow-wrap:anywhere]">
          Memesan sebagai <strong className="font-semibold text-white">{user?.name}</strong>
          {user?.phone_number
            ? <>, <span className="tabular-nums">{user.phone_number}</span></>
            : <>. <Link to="/akun" className="font-semibold text-white underline underline-offset-4">Tambahkan nomor WhatsApp</Link> supaya admin bisa menghubungi Anda.</>}
        </p>
      )}
    </header>
  );

  let isi;
  if (!isAuthenticated) {
    isi = (
      <>
        <h2 className="mt-8 font-display text-2xl font-bold tracking-tight lg:mt-0">Masuk dulu sebelum mengisi formulir</h2>
        <p className="mt-2 max-w-prose text-base leading-relaxed text-slate-800">
          Nomor resi dan berkas desain disimpan di akun Anda. Daftar cukup dengan nama, email, dan nomor WhatsApp.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button as={Link} to={`/login?redirect=${redirect}`} variant="accent" size="lg">Masuk</Button>
          <Link to={`/register?redirect=${redirect}`} className="tombol tombol-secondary tombol-lg">Buat akun</Link>
        </div>
        <h2 className="mt-12 font-display text-2xl font-bold tracking-tight">Yang perlu disiapkan</h2>
        <ul className="pesan-siap mt-5">
          {PERSIAPAN.map(({ Ikon, judul: nama, isi: teks }) => (
            <li key={nama}>
              <span aria-hidden="true" className="kabar-label"><Ikon /></span>
              <div>
                <h3 className="text-base font-semibold">{nama}</h3>
                <p className="max-w-prose text-[15px] leading-6 text-slate-700">{teks}</p>
              </div>
            </li>
          ))}
        </ul>
      </>
    );
  } else if (gagalAwal === 404 || (ubah && awal && !awal.bisa_ubah)) {
    isi = (
      <div className="mt-8 lg:mt-0">
        <h2 className="font-display text-2xl font-bold tracking-tight">{gagalAwal ? 'Pesanan tidak ditemukan' : 'Pesanan ini tidak bisa diubah lagi'}</h2>
        <p className="mt-2 max-w-prose text-base leading-relaxed text-slate-800">
          {gagalAwal
            ? 'Mungkin sudah dihapus atau tercatat di akun lain.'
            : 'Admin sudah memprosesnya. Untuk perubahan, hubungi admin lewat chat di detail pesanan.'}
        </p>
        <Button className="mt-5" size="lg" component={Link} to={gagalAwal ? '/riwayat' : `/riwayat?buka=${awal.id}`}>Buka Pesanan Saya</Button>
      </div>
    );
  } else if (failed) {
    isi = (
      <div role="alert" className="mt-8 lg:mt-0">
        <h2 className="font-display text-2xl font-bold tracking-tight">Formulir belum bisa dimuat</h2>
        <p className="mt-2 text-base text-slate-800">Biasanya karena koneksi ke server terputus sebentar.</p>
        <Button className="mt-5" size="lg" onClick={() => { refresh(); muatAwal(); }}>Muat ulang</Button>
      </div>
    );
  } else if (!produk || (idAwal && !awal) || (idDraf && draf.isi === undefined)) {
    isi = <div className="grid min-h-[40svh] place-items-center"><Spinner size={32} label="Memuat formulir..." /></div>;
  }

  const kategori = searchParams.get('kategori') || '';
  const warna = searchParams.get('warna');
  const contoh = awal ? awal.warna_kain : warna || (isAuthenticated ? '' : 'Khaki');

  return (
    <MainLayout activePage="/pesan" fullWidth>
      {isi ? (
        <div className="pesan -mb-24" style={gayaKain(contoh)}>
          <div className="pesan-isi">{kepala}{isi}</div>
          <PanggungPesan kategori={awal?.kategori_pakaian || kategori || (isAuthenticated ? '' : 'Kemeja')} warna={contoh} tampil={!isAuthenticated} />
        </div>
      ) : (
        <OrderForm key={idAwal || `baru-${draf.putaran}`} produk={produk} awal={awal} ubah={Boolean(ubah)} onSuccess={handleSuccess} {...(idDraf && { draf: draf.isi, drafDipakai: draf.dipakai, drafFokus: draf.putaran > 0, onGantiDraf: gantiDraf })} initialKategori={kategori} initialWarna={warna} initialBahan={searchParams.get('bahan')} initialBordir={searchParams.get('bordir')}
          initialSablon={searchParams.get('sablon')} initialPosisi={searchParams.get('posisi')} initialTambahan={searchParams.get('tambahan')}>
          {kepala}
        </OrderForm>
      )}
    </MainLayout>
  );
}
