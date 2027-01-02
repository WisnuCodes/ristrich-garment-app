import { Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import PortfolioGrid from '../components/organisms/PortfolioGrid';
import Kata from '../components/atoms/Kata';
import { IkonWhatsApp } from '../components/atoms/ikon';
import { waLink } from '../constants/kontak';
import { usePortofolio } from '../hooks/usePortofolio';
import Button from '../components/atoms/Button';

const WADAH = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';

export default function PortofolioPage() {
  const { items, loading, error, refresh } = usePortofolio();
  const total = items.reduce((jumlah, item) => jumlah + (item.jumlah_produksi || 0), 0);

  return (
    <MainLayout activePage="/portofolio" fullWidth>
      <section aria-labelledby="porto-judul" className="overflow-clip bg-white pt-10 text-slate-950 lg:pt-14">
        <div className={WADAH}>
          <h1 id="porto-judul" className="kata-muat font-display text-4xl font-bold tracking-tight lg:text-7xl"><Kata>Portofolio produksi</Kata></h1>
          <p className="hero-rise mt-3 min-h-14 max-w-2xl text-base leading-relaxed text-slate-800 lg:text-lg" style={{ '--i': 1 }}>
            {total > 0 && `${total.toLocaleString('id-ID')} pcs dari ${items.length} pesanan. `}Buka salah satu untuk melihat teknik, jumlah, dan perkiraan harganya.
          </p>
        </div>
        {loading ? (
          <div aria-busy="true" aria-label="Memuat portofolio" className="mt-24 h-svh bg-slate-100" />
        ) : items.length && !error ? <PortfolioGrid items={items} /> : (
          <div className={`${WADAH} py-10`}>
            <p role={error ? 'alert' : undefined} className="rounded-lg bg-slate-100 p-6 text-base">
              {error || 'Belum ada proyek yang ditampilkan.'} {error && <button type="button" onClick={refresh} className="min-h-11 font-semibold underline underline-offset-4">Coba lagi</button>}
            </p>
          </div>
        )}
      </section>

      <section aria-labelledby="porto-ajakan" className="-mb-24 overflow-clip bg-amber-500 text-slate-950">
        <div className="penutup grid">
          <div className="penutup-teks self-center py-16 lg:py-24">
            <h2 id="porto-ajakan" className="kata-gulir font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]"><Kata>Ada model yang mirip dengan kebutuhan Anda?</Kata></h2>
            <p className="muncul mt-4 max-w-lg text-base leading-relaxed lg:text-lg">Kirim logo dan jumlah per ukuran. Harga final dikirim admin setelah desain dicek.</p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button as={Link} to="/pesan" variant="primary" size="lg">Mulai pesan</Button>
              <a href={waLink('Halo CV Ristrich Garment, saya ingin membuat seragam seperti di portofolio')} target="_blank" rel="noopener noreferrer" className="tombol tombol-terang tombol-lg gap-2">
                <IkonWhatsApp sx={{ fontSize: 20 }} aria-hidden="true" /> Tanya via WhatsApp
              </a>
            </div>
          </div>
          <div className="penutup-foto paralaks h-56 overflow-clip md:h-auto">
            <img src="/foto/benang.webp" alt="Gulungan benang jahit berbagai warna" loading="lazy" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
