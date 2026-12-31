import React, { useState, useEffect } from 'react';
import { useParams, useLocation, Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import { ProjectPhoto, ProjectCards, quantity } from '../components/organisms/PortfolioGrid';
import Spinner from '../components/atoms/Spinner';
import { catalogService } from '../services/trackingService';
import { IkonPanahKanan, IkonPanahKiri, IkonWhatsApp } from '../components/atoms/ikon';
import BandingDesain from '../components/molecules/BandingDesain';
import BagikanTautan from '../components/molecules/BagikanTautan';
import { useJudul } from '../hooks/useJudul';
import { waLink } from '../constants/kontak';

export default function PortofolioDetailPage() {
  const { id } = useParams();
  // Data dari kartu yang diklik tampil lebih dulu, lalu diganti data terbaru dari server.
  const kiriman = useLocation().state?.portofolio;
  const [termuat, setTermuat] = useState(null);
  const [semua, setSemua] = useState([]);
  const [error, setError] = useState(null);
  const portofolio = [termuat, kiriman].find((item) => String(item?.id) === id);
  const relatedItems = semua.filter((item) => String(item.id) !== id).slice(0, 3);
  useJudul(error ? 'Portofolio tidak ditemukan' : portofolio?.judul, portofolio?.deskripsi_singkat);

  useEffect(() => {
    window.scrollTo(0, 0);
    let isMounted = true;
    async function loadData() {
      setError(null);
      try {
        const [detailRes, allRes] = await Promise.all([
          catalogService.getPortofolioDetail(id),
          catalogService.getPortofolio().catch(() => ({ data: [] })),
        ]);
        if (isMounted) {
          setTermuat(detailRes.data);
          setSemua(allRes.data || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Data portofolio hasil produksi tidak ditemukan.');
        }
      }
    }
    loadData();
    return () => { isMounted = false; };
  }, [id]);

  if (!portofolio && !error) {
    return (
      <MainLayout activePage="/portofolio">
        <div className="py-32 flex justify-center bg-white rounded-3xl border border-slate-200" data-ui="loading-state">
          <Spinner size={36} label="Memuat dokumentasi hasil produksi..." />
        </div>
      </MainLayout>
    );
  }

  if (error) {
    return (
      <MainLayout activePage="/portofolio">
        <div data-ui="error-state" className="bg-white rounded-3xl border border-slate-200 p-12 text-center max-w-xl mx-auto my-12 space-y-4">
          <div className="text-sm font-bold text-slate-900 font-display">Portofolio Tidak Ditemukan</div>
          <p className="text-xs text-slate-600 leading-relaxed">
            {error}
          </p>
          <div className="pt-2">
            <Link to="/portofolio">
              <span className="inline-flex items-center p-3 text-sm font-semibold">
                <IkonPanahKiri sx={{ fontSize: 14, mr: 1 }} />
                Kembali ke Galeri Portofolio
              </span>
            </Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout activePage="/portofolio">
      <Link to="/portofolio" className="inline-flex items-center gap-2 min-h-11 mb-4 text-sm font-medium text-slate-600 hover:text-slate-950">
        <IkonPanahKiri fontSize="small" /> Kembali ke portofolio
      </Link>
      <section className="grid lg:grid-cols-[1.15fr_1fr] items-start gap-6 lg:gap-10 mb-12" data-ui="porto-showcase">
        <ProjectPhoto key={id} item={portofolio} detail />
        <div className="min-w-0 break-words">
          <span className="text-sm font-semibold text-amber-800">{portofolio.kategori}</span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-display font-bold tracking-tight">{portofolio.judul}</h1>
          <p className="mt-3 text-sm text-slate-600 leading-relaxed">{portofolio.deskripsi_singkat}</p>
          <dl className="my-6 divide-y divide-slate-200 border-y border-slate-200 text-sm">
            {[
              ['Klien', portofolio.klien],
              ['Bahan', portofolio.bahan_terpakai],
              ['Teknik', portofolio.teknik_identitas],
              ['Jumlah produksi', quantity(portofolio)],
            ].map(([label, value]) => value && (
              <div key={label} className="grid grid-cols-[38%_1fr] gap-3 py-3">
                <dt className="text-slate-600">{label}</dt>
                <dd className="font-semibold tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-col sm:flex-row gap-3 text-sm font-semibold">
            <Link to={`/pesan?kategori=${encodeURIComponent(portofolio.kategori || '')}`}
              className="tombol tombol-accent tombol-lg flex-1 gap-2">
              Pesan model serupa <IkonPanahKanan fontSize="small" />
            </Link>
            <a href={waLink('Halo CV Ristrich Garment, saya ingin berkonsultasi tentang ' + portofolio.judul)}
              target="_blank" rel="noopener noreferrer"
              className="tombol tombol-secondary tombol-lg gap-2">
              <IkonWhatsApp fontSize="small" /> WhatsApp
            </a>
          </div>
          <BagikanTautan jenis="portofolio" id={portofolio.id} judul={portofolio.judul} className="mt-3" />
        </div>
      </section>
      {portofolio.foto_desain_url && (
        <section aria-labelledby="banding-judul" className="mb-12 grid items-center gap-6 border-t border-slate-200 pt-8 lg:grid-cols-[1fr_1.15fr] lg:gap-10">
          <div className="max-w-md">
            <h2 id="banding-judul" className="font-display text-xl font-bold">Dari desain ke hasil jadi</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Geser garisnya untuk mencocokkan gambar desain yang disetujui pelanggan dengan pakaian yang kami kirim.
            </p>
          </div>
          <BandingDesain key={portofolio.id} desain={portofolio.foto_desain_url} hasil={portofolio.gambar_url} judul={portofolio.judul} />
        </section>
      )}
      {relatedItems.length > 0 && (
        <section className="border-t border-slate-200 pt-8 mb-10">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-display text-xl font-bold">Proyek lainnya</h2>
            <Link to="/portofolio" className="py-3 text-sm font-semibold hover:underline">Lihat semua</Link>
          </div>
          <ProjectCards items={relatedItems} />
        </section>
      )}
    </MainLayout>
  );
}
