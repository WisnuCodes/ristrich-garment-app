import React from 'react';
import { useSearchParams, useNavigate, useLocation, Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import Button from '../components/atoms/Button';
import OrderForm from '../components/organisms/OrderForm';
import Spinner from '../components/atoms/Spinner';
import { useProduk } from '../hooks/useProduk';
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
  const { items: produk, failed, refresh } = useProduk();
  const redirect = encodeURIComponent(pathname + search);

  const handleSuccess = (pesananData) => {
    navigate(`/sukses?resi=${encodeURIComponent(pesananData?.kode_resi || '')}`);
  };

  return (
    <MainLayout activePage="/pesan">
      <div className="pt-6 pb-20">
        <header className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-12">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight font-display">
              Pesan seragam
            </h1>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Isi pakaian, jumlah per ukuran, dan unggah desainnya. Perkiraan harga di ringkasan ikut berubah
              setiap kali Anda mengganti pilihan.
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

        {isAuthenticated ? failed ? (
          <div role="alert" className="max-w-xl rounded-lg bg-white p-8">
            <h2 className="text-lg font-bold text-slate-900">Daftar produk belum bisa dimuat</h2>
            <p className="mt-1 text-sm text-slate-600">Biasanya karena koneksi ke server terputus sebentar.</p>
            <Button className="mt-5" onClick={refresh}>Muat ulang</Button>
          </div>
        ) : !produk ? (
          <div className="flex justify-center py-24"><Spinner size={32} label="Memuat produk..." /></div>
        ) : (
          <OrderForm produk={produk} onSuccess={handleSuccess} initialKategori={searchParams.get('kategori') || ''} />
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
