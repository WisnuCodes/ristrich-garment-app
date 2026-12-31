import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams, useNavigate, useLocation, Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import Button from '../components/atoms/Button';
import OrderForm from '../components/organisms/OrderForm';
import Spinner from '../components/atoms/Spinner';
import { useProduk } from '../hooks/useProduk';
import { pesananService } from '../services/pesananService';
import { useAuthStore } from '../stores/authStore';

const PERSIAPAN = [
  { judul: 'Jenis pakaian dan bahan', isi: 'Kemeja PDH, kaos, polo, jaket, rompi, atau jersey. Bahan bisa dipilih dari daftar atau ditulis sendiri.' },
  { judul: 'Jumlah per ukuran', isi: 'Siapkan jumlah pesanan untuk setiap ukuran dari S sampai 3XL.' },
  { judul: 'Berkas desain', isi: 'JPG, PNG, PDF, atau ZIP sampai 10 MB. Foto sketsa di kertas juga diterima.' },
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

  const failed = gagalProduk || gagalAwal;
  const awal = String(pesananAwal?.id) === idAwal ? pesananAwal : null;
  const judul = ubah ? 'Ubah pesanan' : idAwal ? 'Pesan lagi' : 'Pesan seragam';
  const redirect = encodeURIComponent(pathname + search);

  const handleSuccess = (pesananData) => {
    if (ubah) return navigate(`/riwayat?buka=${pesananData.id}`);
    navigate(`/sukses?resi=${encodeURIComponent(pesananData?.kode_resi || '')}`);
  };

  return (
    <MainLayout activePage="/pesan">
      <div className="pt-6 pb-20">
        <header className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-12">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight font-display">
              {judul}{awal && <span className="tabular-nums"> {awal.kode_resi}</span>}
            </h1>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              {ubah
                ? 'Ganti yang perlu, lalu simpan. Nomor pesanan tetap sama.'
                : idAwal
                ? 'Rincian pesanan lama sudah terisi. Perkiraan harga memakai tarif yang berlaku sekarang.'
                : 'Isi pakaian, jumlah per ukuran, dan unggah desainnya. Perkiraan harga di ringkasan ikut berubah setiap kali Anda mengganti pilihan.'}
            </p>
          </div>

          {isAuthenticated && (
            <p className="text-sm text-slate-600 lg:text-right">
              Memesan sebagai <strong className="font-semibold text-slate-900">{user?.name}</strong>
              <span className="block tabular-nums">
                {user?.email}
                {user?.phone_number ? `, ${user.phone_number}` : ''}
              </span>
              {!user?.phone_number && (
                <span className="block text-amber-900">Nomor WhatsApp belum tercatat di akun ini.</span>
              )}
            </p>
          )}
        </header>

        {isAuthenticated ? gagalAwal === 404 || (ubah && awal && !awal.bisa_ubah) ? (
          <div className="max-w-xl rounded-lg bg-white p-8">
            <h2 className="text-lg font-bold text-slate-900">
              {gagalAwal ? 'Pesanan tidak ditemukan' : 'Pesanan ini tidak bisa diubah lagi'}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {gagalAwal
                ? 'Mungkin sudah dihapus atau tercatat di akun lain.'
                : 'Admin sudah memprosesnya. Untuk perubahan, hubungi admin lewat chat di detail pesanan.'}
            </p>
            <Button className="mt-5" size="lg" component={Link} to={gagalAwal ? '/riwayat' : `/riwayat?buka=${awal.id}`}>Buka Pesanan Saya</Button>
          </div>
        ) : failed ? (
          <div role="alert" className="max-w-xl rounded-lg bg-white p-8">
            <h2 className="text-lg font-bold text-slate-900">Formulir belum bisa dimuat</h2>
            <p className="mt-1 text-sm text-slate-600">Biasanya karena koneksi ke server terputus sebentar.</p>
            <Button className="mt-5" onClick={() => { refresh(); muatAwal(); }}>Muat ulang</Button>
          </div>
        ) : !produk || (idAwal && !awal) ? (
          <div className="flex justify-center py-24"><Spinner size={32} label="Memuat formulir..." /></div>
        ) : (
          <OrderForm key={idAwal || 'baru'} produk={produk} awal={awal} ubah={Boolean(ubah)} onSuccess={handleSuccess} initialKategori={searchParams.get('kategori') || ''} />
        ) : (
          <section aria-labelledby="masuk-judul" className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-10 lg:gap-16">
            <div className="max-w-md">
              <h2 id="masuk-judul" className="text-xl font-bold text-slate-900 tracking-tight">
                Masuk dulu sebelum mengisi formulir
              </h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Nomor resi dan berkas desain disimpan di akun Anda, jadi semua pesanan bisa dilihat lagi di
                halaman Pesanan Saya. Daftar cukup dengan nama, email, dan nomor WhatsApp.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3">
                <Link
                  to={`/login?redirect=${redirect}`}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-md bg-amber-500 text-sm font-bold text-slate-900 hover:bg-amber-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  Masuk
                </Link>
                <Link
                  to={`/register?redirect=${redirect}`}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-md bg-slate-900 text-sm font-semibold text-white hover:bg-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  Buat akun
                </Link>
              </div>
            </div>

            <div className="rounded-lg bg-white p-6 sm:p-8">
              <h3 className="text-base font-bold text-slate-900">Yang perlu disiapkan</h3>
              <dl className="mt-5 space-y-5">
                {PERSIAPAN.map((p) => (
                  <div key={p.judul}>
                    <dt className="text-sm font-semibold text-slate-900">{p.judul}</dt>
                    <dd className="mt-1 text-sm text-slate-600 leading-relaxed">{p.isi}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        )}
      </div>
    </MainLayout>
  );
}
