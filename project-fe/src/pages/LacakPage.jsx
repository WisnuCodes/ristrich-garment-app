import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import SearchResiInput from '../components/molecules/SearchResiInput';
import KabarLangsung from '../components/molecules/KabarLangsung';
import JalurProduksi from '../components/organisms/JalurProduksi';
import TrackingTimeline, { TAHAP_PRODUKSI } from '../components/organisms/TrackingTimeline';
import LabelJahit from '../components/molecules/LabelJahit';
import Tenunan, { anyamanKain } from '../components/molecules/Tenunan';
import { gayaKain } from '../components/molecules/AdeganLacak';
import PembukaLacak from '../components/organisms/PembukaLacak';
import { useGulir } from '../hooks/useGulir';
import { useTracking } from '../hooks/useTracking';
import { useAuthStore } from '../stores/authStore';
import Kata from '../components/atoms/Kata';
import { IkonWhatsApp } from '../components/atoms/ikon';
import { waLink } from '../constants/kontak';
import { formatDateIndo, keteranganPengiriman, keteranganSelesai } from '../utils/formatters';

const WADAH = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const JUDUL = 'kata-gulir font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]';
const BESAR = 'kata-muat font-display text-4xl font-bold tracking-tight lg:text-[clamp(3rem,4.6vw,4.5rem)] lg:leading-[1.05]';
const TAUTAN = 'inline-flex min-h-11 items-center text-base font-semibold underline decoration-2 underline-offset-4 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

/** Kain dan label pesanan. Warna serta anyamannya dari bahan yang dipesan, jahitan tepinya sejauh tahap produksinya. */
function KainPesanan({ data, resi, mencari }) {
  return (
    <div aria-hidden="true" data-mencari={mencari || undefined} className="lacak-pesanan">
      <Tenunan anyaman="polos" warna="#475569" className="lacak-kain" />
      {data && <div key={data.kode_resi} className="lacak-gelar"><Tenunan anyaman={anyamanKain(data.jenis_bahan)} warna={gayaKain(data.warna_kain)['--kain']} className="lacak-kain" /></div>}
      <LabelJahit
        judul={resi}
        baris={data ? `${data.kategori_pakaian} · ${data.total_pcs.toLocaleString('id-ID')} pcs` : mencari ? 'Mencari pesanan' : 'Belum bisa ditampilkan'}
        terjahit={data ? Math.max(0, data.status_step) / TAHAP_PRODUKSI.length : 0}
      />
    </div>
  );
}

const BAGIAN_RESI = [
  ['RG-', 'Ristrich Garment. Resi dari ekspedisi memakai nomor lain.'],
  ['2026-', 'Tahun formulir pemesanan dikirim.'],
  ['8812', 'Empat angka acak milik satu pesanan.'],
];

function LinkPesananSaya({ className }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return isAuthenticated ? (
    <Link to="/riwayat" className={className}>Buka Pesanan Saya</Link>
  ) : (
    <Link to="/login?redirect=%2Friwayat" className={className}>Masuk untuk melihat resi Anda</Link>
  );
}

function Butir({ nama, children }) {
  return (
    <div className="min-w-0">
      <dt className="text-sm">{nama}</dt>
      <dd className="mt-0.5 break-words text-lg font-bold tabular-nums">{children}</dd>
    </div>
  );
}

function StatusPesanan({ data, liveNotification }) {
  const selesai = keteranganSelesai(data);
  const batal = data.status_pemesanan === 'Dibatalkan';
  return (
    <>
      <h2 key={data.status_pemesanan} className={BESAR}><Kata>{data.status_pemesanan}</Kata></h2>
      {liveNotification && (
        <p role="status" className="hero-rise mt-3 inline-block rounded-lg bg-slate-950 px-4 py-2 text-base text-white">
          Baru diperbarui: <strong>{liveNotification.status}</strong>, <span className="tabular-nums">{liveNotification.time} WIB</span>
        </p>
      )}
      {batal && (
        <p className="hero-rise mt-3 max-w-3xl text-lg font-semibold leading-relaxed">
          {data.alasan_batal || 'Alasan pembatalan belum dicatat admin. Hubungi admin untuk penjelasan lebih lanjut.'}
        </p>
      )}
      {data.status_step === 0 && !batal && (
        <p className="hero-rise mt-3 max-w-3xl text-lg leading-relaxed">Admin akan memeriksa desain dan ketersediaan bahan sebelum produksi.</p>
      )}
      <div className="overflow-clip">
        <dl className="lacak-butir hero-rise mt-6 grid grid-cols-2 gap-x-6 gap-y-4" style={{ '--i': 4 }}>
          {selesai && <div className="col-span-2"><Butir nama={selesai.label}>{selesai.nilai}</Butir></div>}
          {data.status_pemesanan === 'Selesai' && <div className="col-span-2"><Butir nama="Pengiriman">{keteranganPengiriman(data)}</Butir></div>}
          <Butir nama="Atas nama">{data.pelanggan_nama}</Butir>
          <Butir nama="Jumlah">{data.total_pcs} pcs</Butir>
          <Butir nama="Pesanan masuk">{formatDateIndo(data.tanggal_masuk)}</Butir>
        </dl>
      </div>
      {selesai?.catatan && <p className="mt-3 max-w-3xl break-words text-base font-semibold">{selesai.catatan}</p>}
    </>
  );
}

export default function LacakPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryResi = searchParams.get('resi')?.trim();
  const { loading, data, error, trackOrder, searchedResi, wsConnected, liveNotification } = useTracking();

  useEffect(() => {
    if (queryResi) trackOrder(queryResi);
  }, [queryResi, trackOrder]);

  const handleSearch = (resi) => {
    const clean = resi.trim().toUpperCase();
    if (clean === queryResi) {
      trackOrder(clean);
    } else {
      setSearchParams({ resi: clean });
    }
  };

  const hasil = queryResi && !loading && !error ? data : null;
  const gagal = queryResi && !loading && error;
  const gulir = useGulir('(min-width: 1024px) and (min-height: 36rem)') && !queryResi;
  let langkah = queryResi ? 0 : TAHAP_PRODUKSI.length;
  if (hasil && hasil.status_pemesanan !== 'Dibatalkan') langkah = hasil.status_step;

  return (
    <MainLayout activePage="/lacak" fullWidth>
      {!queryResi ? (
        <PembukaLacak onCari={handleSearch}>
          <LinkPesananSaya className={`${TAUTAN} decoration-slate-950 hover:decoration-white focus-visible:outline-slate-950`} />
        </PembukaLacak>
      ) : (
        <section aria-labelledby="lacak-judul" className="lacak-hasil overflow-clip bg-amber-500 text-slate-950">
          <div className="lacak-status">
            <div className="max-w-xl">
              <label htmlFor="cari-resi" className="mb-2 block text-base font-semibold">Nomor resi</label>
              <SearchResiInput key={queryResi} inputId="cari-resi" onSearch={handleSearch} defaultValue={queryResi} loading={loading} placeholder="RG-2026-8812" besar />
            </div>
            <h1 id="lacak-judul" className="mt-8 font-display text-xl font-bold tracking-tight lg:text-2xl">{hasil ? `Pesanan ${hasil.kode_resi}` : 'Lacak pesanan konveksi'}</h1>
            <div aria-live="polite" aria-busy={Boolean(loading)} className="mt-1 lg:min-h-52">
              {loading && <p className={BESAR}><Kata>{`Mencari ${searchedResi}`}</Kata></p>}
              {gagal && (
                <>
                  <h2 className={BESAR}><Kata>Resi belum bisa ditampilkan</Kata></h2>
                  <p className="hero-rise mt-3 text-lg font-semibold leading-relaxed" style={{ '--i': 2 }}>{error}</p>
                  <p className="hero-rise mt-1 text-base leading-relaxed" style={{ '--i': 3 }}>
                    Format resi CV Ristrich: RG-tahun-nomor, misalnya <span className="font-semibold tabular-nums">RG-2026-8812</span>. Resi yang benar selalu tercantum di halaman Pesanan Saya.
                  </p>
                  <LinkPesananSaya className={`${TAUTAN} mt-1 decoration-slate-950 focus-visible:outline-slate-950`} />
                </>
              )}
              {hasil && <StatusPesanan data={hasil} liveNotification={liveNotification} />}
            </div>
          </div>
          <KainPesanan data={hasil} resi={queryResi.toUpperCase()} mencari={!gagal && !hasil} />
        </section>
      )}

      <section aria-labelledby="tahap-title" className={gulir ? 'bg-white' : 'overflow-clip bg-white'}>
        <h2 id="tahap-title" className="sr-only">Tahap produksi</h2>
        <JalurProduksi
          tahap={hasil?.timeline?.length ? hasil.timeline : TAHAP_PRODUKSI}
          langkah={langkah}
          hasil={Boolean(hasil)}
          mencari={loading}
          gulir={gulir}
          kategori={hasil?.kategori_pakaian || 'Kemeja'}
          warna={hasil?.warna_kain || 'Biru Benhur (#1F4FA0)'}
        >
          {hasil && <KabarLangsung data={hasil} terhubung={wsConnected} baru={liveNotification?.time} onCekUlang={() => trackOrder(searchedResi)} />}
        </JalurProduksi>
      </section>

      {hasil && <TrackingTimeline data={hasil} />}

      {!queryResi && (
        <section aria-labelledby="resi-arti" className="relative isolate overflow-clip py-20 text-white lg:py-28">
          <Tenunan anyaman="drill" warna="#1e3a5f" className="lacak-kain" />
          <div className={WADAH}>
            <h2 id="resi-arti" className={`${JUDUL} max-w-4xl`}><Kata>Resi terbit begitu formulir pemesanan terkirim</Kata></h2>
          </div>
          <dl aria-label="Arti nomor resi RG-2026-8812" className="resi-pita">
            {BAGIAN_RESI.map(([teks, arti]) => (
              <div key={teks}>
                <dt className="resi-potong">{teks}</dt>
                <dd className="muncul resi-arti">{arti}</dd>
              </div>
            ))}
          </dl>
          <div className={WADAH}>
            <div className="grid gap-x-12 gap-y-6 border-t-2 border-dashed border-amber-500 pt-8 text-base leading-relaxed lg:grid-cols-3 lg:text-lg">
              <p className="muncul">Sebelum tahap pertama, pesanan menunggu konfirmasi admin. Gunakan resi untuk memeriksa keputusan admin.</p>
              <p className="muncul">Resi bisa dibagikan ke rekan kantor, karena halaman ini hanya menampilkan nama depan dan inisial pemesan.</p>
              <div className="muncul">
                <p>Nomor resi setiap pesanan tercantum di halaman Pesanan Saya.</p>
                <LinkPesananSaya className={`${TAUTAN} mt-1 decoration-amber-500 hover:decoration-white focus-visible:outline-amber-400`} />
              </div>
            </div>
          </div>
        </section>
      )}

      <section aria-labelledby="bantuan-resi-title" className="-mb-24 overflow-clip bg-amber-500 text-slate-950">
        <div className="penutup penutup-potong grid">
          <div className="penutup-teks self-center py-16 lg:py-24">
            <h2 id="bantuan-resi-title" className={JUDUL}><Kata>Resi hilang atau status lama tidak berubah?</Kata></h2>
            <p className="muncul mt-4 max-w-lg text-base leading-relaxed lg:text-lg">Hubungi admin dengan menyebutkan nama pemesan dan tanggal pemesanan.</p>
            <a
              href={waLink('Halo CV Ristrich Garment, saya ingin menanyakan status pesanan saya')}
              target="_blank"
              rel="noopener noreferrer"
              className="tombol tombol-primary tombol-lg mt-7 gap-2"
            >
              <IkonWhatsApp sx={{ fontSize: 20 }} aria-hidden="true" /> Tanya admin di WhatsApp
            </a>
          </div>
          <div className="penutup-foto h-56 overflow-clip md:h-auto">
            <img src="/foto/jahitan.webp" alt="Jahitan benang kuning di atas kain denim" loading="lazy" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
