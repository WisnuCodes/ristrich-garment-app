import React, { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import SearchResiInput from '../components/molecules/SearchResiInput';
import KabarLangsung from '../components/molecules/KabarLangsung';
import JalurProduksi from '../components/organisms/JalurProduksi';
import TrackingTimeline, { TAHAP_PRODUKSI } from '../components/organisms/TrackingTimeline';
import { useTracking } from '../hooks/useTracking';
import { useAuthStore } from '../stores/authStore';
import Kata from '../components/atoms/Kata';
import { IkonJarum, IkonWhatsApp } from '../components/atoms/ikon';
import { waLink } from '../constants/kontak';
import { formatDateIndo, keteranganPengiriman, keteranganSelesai } from '../utils/formatters';

const WADAH = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const JUDUL = 'kata-gulir font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]';
const BESAR = 'kata-muat font-display text-4xl font-bold tracking-tight lg:text-6xl lg:leading-[1.05]';
const TAUTAN = 'inline-flex min-h-11 items-center text-base font-semibold underline decoration-2 underline-offset-4 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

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
  let langkah = queryResi ? 0 : TAHAP_PRODUKSI.length;
  if (hasil && hasil.status_pemesanan !== 'Dibatalkan') langkah = hasil.status_step;

  return (
    <MainLayout activePage="/lacak" fullWidth>
      <section aria-labelledby="lacak-judul" className="overflow-clip bg-amber-500 text-slate-950">
        <div className={`${WADAH} pb-8 pt-8 lg:pb-9 lg:pt-10`}>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,27rem)] lg:items-center lg:gap-10">
            <h1 id="lacak-judul" className={queryResi ? 'font-display text-xl font-bold tracking-tight lg:text-2xl' : BESAR}>
              {hasil ? `Pesanan ${hasil.kode_resi}` : queryResi ? 'Lacak pesanan konveksi' : <Kata>Lacak pesanan konveksi</Kata>}
            </h1>
            <div>
              <label htmlFor="cari-resi" className="mb-2 block text-base font-semibold">Nomor resi</label>
              <SearchResiInput
                key={queryResi || 'kosong'}
                inputId="cari-resi"
                onSearch={handleSearch}
                defaultValue={queryResi || ''}
                loading={loading}
                placeholder="RG-2026-8812"
                besar
              />
            </div>
          </div>

          <div aria-live="polite" aria-busy={Boolean(loading)} className={queryResi ? 'mt-6 lg:min-h-36' : 'mt-4'}>
            {!queryResi && (
              <p className="hero-rise max-w-2xl text-base leading-relaxed lg:text-lg" style={{ '--i': 3 }}>
                Masukkan nomor resi untuk melihat pesanan Anda sedang di tahap mana, dari verifikasi admin sampai siap diambil atau dikirim.
              </p>
            )}
            {loading && <p className={BESAR}><Kata>{`Mencari ${searchedResi}`}</Kata></p>}
            {gagal && (
              <>
                <h2 className={BESAR}><Kata>Resi belum bisa ditampilkan</Kata></h2>
                <p className="hero-rise mt-3 max-w-3xl text-lg font-semibold leading-relaxed" style={{ '--i': 2 }}>{error}</p>
                <p className="hero-rise mt-1 max-w-3xl text-base leading-relaxed" style={{ '--i': 3 }}>
                  Format resi CV Ristrich: RG-tahun-nomor, misalnya <span className="font-semibold tabular-nums">RG-2026-8812</span>. Resi yang benar selalu tercantum di halaman Pesanan Saya.
                </p>
                <LinkPesananSaya className={`${TAUTAN} mt-1 decoration-slate-950 focus-visible:outline-slate-950`} />
              </>
            )}
            {hasil && <StatusPesanan data={hasil} liveNotification={liveNotification} />}
          </div>
        </div>
      </section>

      <section aria-labelledby="tahap-title" className="overflow-clip bg-white">
        <h2 id="tahap-title" className="sr-only">Tahap produksi</h2>
        <JalurProduksi
          tahap={hasil?.timeline?.length ? hasil.timeline : TAHAP_PRODUKSI}
          langkah={langkah}
          hasil={Boolean(hasil)}
          mencari={loading}
          kategori={hasil?.kategori_pakaian || 'Kemeja'}
          warna={hasil?.warna_kain || 'Biru Benhur (#1F4FA0)'}
        >
          {hasil && <KabarLangsung data={hasil} terhubung={wsConnected} baru={liveNotification?.time} onCekUlang={() => trackOrder(searchedResi)} />}
        </JalurProduksi>
      </section>

      {hasil && <TrackingTimeline data={hasil} />}

      {!queryResi && (
        <section aria-labelledby="resi-arti" className="overflow-clip bg-slate-950 py-20 text-white lg:py-28">
          <div className={WADAH}>
            <h2 id="resi-arti" className={JUDUL}><Kata>Resi terbit begitu formulir pemesanan terkirim</Kata></h2>
            <div className="resi-besar mt-12 lg:mt-16">
              <p aria-label="Contoh resi RG-2026-8812" className="kata-gulir relative inline-block whitespace-nowrap font-display font-bold tabular-nums tracking-tight">
                {BAGIAN_RESI.map(([teks], i) => (
                  <span key={teks} aria-hidden="true" className="kata"><span style={{ '--k': i * 3 }}>{teks}</span></span>
                ))}
                <span aria-hidden="true" className="resi-benang" />
                <IkonJarum aria-hidden="true" className="resi-jarum" />
              </p>
              <dl className="resi-arti mt-6">
                {BAGIAN_RESI.map(([teks, arti]) => (
                  <div key={teks} className="muncul">
                    <dt className="font-display text-xl font-bold text-amber-400 tabular-nums">{teks.replace('-', '')}</dt>
                    <dd className="mt-1 max-w-xs text-base leading-relaxed">{arti}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="mt-14 grid gap-x-12 gap-y-8 text-base leading-relaxed lg:mt-20 lg:grid-cols-3 lg:text-lg">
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

      <section aria-labelledby="bantuan-resi-title" className="-mb-24 overflow-clip bg-white text-slate-950">
        <div className="penutup grid">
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
          <div className="penutup-foto paralaks h-56 overflow-clip md:h-auto">
            <img src="/foto/jahitan.webp" alt="Jahitan benang kuning di atas kain denim" loading="lazy" className="h-full w-full object-cover" />
          </div>
        </div>
      </section>
    </MainLayout>
  );
}
