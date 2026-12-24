import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import SearchResiInput from '../components/molecules/SearchResiInput';
import TrackingTimeline, { TAHAP_PRODUKSI } from '../components/organisms/TrackingTimeline';
import { useTracking } from '../hooks/useTracking';
import { useAuthStore } from '../stores/authStore';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { waLink } from '../constants/kontak';

const linkClass =
  'inline-flex items-center min-h-[44px] text-sm font-semibold text-slate-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-900 transition-colors rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600';

function LinkPesananSaya({ isAuthenticated }) {
  return isAuthenticated ? (
    <Link to="/riwayat" className={linkClass}>Buka Pesanan Saya</Link>
  ) : (
    <Link to="/login?redirect=%2Friwayat" className={linkClass}>Masuk untuk melihat resi Anda</Link>
  );
}

export default function LacakPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryResi = searchParams.get('resi');
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { loading, data, error, trackOrder, searchedResi, wsConnected, liveNotification } = useTracking();

  useEffect(() => {
    if (queryResi && queryResi.trim()) {
      trackOrder(queryResi.trim());
    }
  }, [queryResi, trackOrder]);

  const handleSearch = (resi) => {
    const clean = resi.trim().toUpperCase();
    if (clean === queryResi) {
      trackOrder(clean);
    } else {
      setSearchParams({ resi: clean });
    }
  };

  return (
    <MainLayout activePage="/lacak">
      <div className="max-w-5xl mx-auto pt-4 sm:pt-8 pb-16">
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-end mb-8">
          <div className="max-w-xl">
            <h1 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight font-display">
              Lacak pesanan konveksi
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
              Masukkan nomor resi untuk melihat pesanan Anda sedang di tahap mana, dari verifikasi
              admin, potong dan jahit, sampai siap diambil.
            </p>
          </div>
          <div>
            <label htmlFor="cari-resi" className="block text-sm font-semibold text-slate-900 mb-2">
              Nomor resi
            </label>
            <SearchResiInput
              key={queryResi || 'kosong'}
              inputId="cari-resi"
              onSearch={handleSearch}
              defaultValue={queryResi || ''}
              loading={loading}
              placeholder="RG-2026-0001"
            />
          </div>
        </section>

        <section aria-live="polite" aria-busy={loading} className="mb-12">
          {loading ? (
            <div className="bg-white rounded-2xl px-6 sm:px-8 py-8 min-h-[420px]">
              <p className="sr-only">Mencari resi {searchedResi}...</p>
              <div aria-hidden="true" className="animate-pulse motion-reduce:animate-none">
                <div className="h-9 w-56 rounded-md bg-slate-100" />
                <div className="h-4 w-72 max-w-full rounded bg-slate-100 mt-3" />
                <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 mt-12">
                  {TAHAP_PRODUKSI.map((t) => (
                    <div key={t.label}>
                      <div className="h-[18px] w-[18px] rounded-[4px] bg-slate-100" />
                      <div className="h-4 w-28 rounded bg-slate-100 mt-5" />
                      <div className="h-3 w-full rounded bg-slate-100 mt-3" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : error ? (
            <div className="bg-white rounded-2xl px-6 sm:px-8 py-8 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
              <div className="max-w-xl">
                <h2 className="text-xl font-extrabold text-slate-950 font-display">Resi belum bisa ditampilkan</h2>
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">{error}</p>
                <p className="text-sm text-slate-500 mt-3 leading-relaxed">
                  Format resi CV Ristrich: <span className="font-semibold text-slate-800 tabular-nums">RG-tahun-nomor</span>,
                  misalnya <span className="font-semibold text-slate-800 tabular-nums">RG-2026-0001</span>.
                  Resi yang benar selalu tercantum di halaman Pesanan Saya.
                </p>
              </div>
              <LinkPesananSaya isAuthenticated={isAuthenticated} />
            </div>
          ) : data ? (
            <TrackingTimeline
              data={data}
              wsConnected={wsConnected}
              liveNotification={liveNotification}
              onRefresh={() => trackOrder(searchedResi)}
            />
          ) : (
            <div className="bg-white rounded-2xl px-6 sm:px-8 py-8 grid gap-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
              <div>
                <h2 className="text-xl font-extrabold text-slate-950 font-display leading-snug">
                  Resi terbit begitu formulir pemesanan terkirim
                </h2>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                  Nomor resi setiap pesanan tercantum di halaman Pesanan Saya. Resi bisa dibagikan ke
                  rekan kantor, karena halaman ini hanya menampilkan nama depan dan inisial pemesan.
                </p>
                <div className="mt-2">
                  <LinkPesananSaya isAuthenticated={isAuthenticated} />
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-4">Arti setiap status</h3>
                <p className="mb-4 text-sm text-slate-600">Sebelum tahap pertama, pesanan menunggu konfirmasi admin. Gunakan resi untuk memeriksa keputusan admin.</p>
                <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
                  {TAHAP_PRODUKSI.map((t, i) => (
                    <div key={t.label} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className={`mt-1 shrink-0 w-3 h-3 rounded-[3px] ${i === TAHAP_PRODUKSI.length - 1 ? 'bg-amber-500' : 'bg-slate-900'}`}
                      />
                      <div>
                        <dt className="text-sm font-bold text-slate-950">{t.label}</dt>
                        <dd className="text-sm text-slate-600 mt-0.5 leading-relaxed">{t.description}</dd>
                      </div>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          )}
        </section>

        <section
          aria-labelledby="bantuan-resi-title"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-slate-900 text-white px-6 sm:px-8 py-6"
        >
          <div className="max-w-xl">
            <h2 id="bantuan-resi-title" className="text-base font-bold font-display">
              Resi hilang atau status lama tidak berubah?
            </h2>
            <p className="text-sm text-slate-300 mt-1 leading-relaxed">
              Hubungi admin dengan menyebutkan nama pemesan dan tanggal pemesanan.
            </p>
          </div>
          <a
            href={waLink('Halo CV Ristrich Garment, saya ingin menanyakan status pesanan saya')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 bg-white hover:bg-amber-50 text-slate-900 rounded-lg text-sm font-bold transition-colors shrink-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <WhatsAppIcon sx={{ fontSize: 18, color: '#15803d' }} aria-hidden="true" />
            <span>Tanya admin di WhatsApp</span>
          </a>
        </section>
      </div>
    </MainLayout>
  );
}
