import { Link } from 'react-router-dom';
import ArrowForward from '@mui/icons-material/ArrowForward';
import MainLayout from '../components/templates/MainLayout';
import PortfolioGrid from '../components/organisms/PortfolioGrid';

export default function PortofolioPage() {
  return (
    <MainLayout activePage="/portofolio">
      <header className="pt-3 sm:pt-6 mb-7">
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight font-display">Portofolio produksi</h1>
        <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
          Pilih jenis pakaian untuk melihat bahan, teknik pengerjaan, dan jumlah produksi tiap proyek.
        </p>
      </header>
      <PortfolioGrid />
      <section className="my-10 rounded-2xl bg-slate-900 text-white p-6 sm:p-9 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div>
          <h2 className="font-display font-bold text-xl">Sudah punya referensi model?</h2>
          <p className="text-sm text-slate-300 mt-2">Kirim desain dan rincian ukuran melalui formulir pemesanan.</p>
        </div>
        <Link to="/pesan" className="inline-flex justify-center items-center gap-3 rounded-lg px-5 min-h-12 bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold">
          Buat pesanan <ArrowForward fontSize="small" />
        </Link>
      </section>
    </MainLayout>
  );
}
