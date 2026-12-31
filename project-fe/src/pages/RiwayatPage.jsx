import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Link, useSearchParams } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import Button from '../components/atoms/Button';
import Input from '../components/atoms/Input';
import Kata from '../components/atoms/Kata';
import Busana from '../components/molecules/Busana';
import DetailPesanan from '../components/organisms/DetailPesanan';
import KartuPesanan from '../components/organisms/KartuPesanan';
import { useAuth } from '../hooks/useAuth';
import { useKabarStore } from '../stores/kabarStore';
import { usePesanan } from '../hooks/usePesanan';
import { formatTanggal } from '../utils/formatters';

const WADAH = 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8';
const BERAKHIR = ['Selesai', 'Dibatalkan'];
const sedangBerjalan = (o) => !BERAKHIR.includes(o.status_pemesanan);
const SARINGAN = {
  Semua: () => true,
  Berjalan: sedangBerjalan,
  Selesai: (o) => o.status_pemesanan === 'Selesai',
  Dibatalkan: (o) => o.status_pemesanan === 'Dibatalkan',
};

/** Baju di kartu berpindah ke dalam detail, dan kembali lagi saat detail ditutup. */
function pindahkanBaju(id, asal, tujuan, ubah) {
  const cari = (wadah) => document.querySelector(`${wadah} [data-baju="${id}"]`);
  const awal = cari(asal);
  if (!awal || !document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return ubah();
  let akhir;
  awal.style.viewTransitionName = 'pesanan-baju';
  const pindah = document.startViewTransition(() => {
    flushSync(ubah);
    awal.style.viewTransitionName = '';
    akhir = cari(tujuan);
    if (akhir) akhir.style.viewTransitionName = 'pesanan-baju';
  });
  const bersihkan = () => { if (akhir) akhir.style.viewTransitionName = ''; };
  return pindah.finished.then(bersihkan, bersihkan);
}

function ringkasan(orders) {
  const berjalan = orders.filter(sedangBerjalan);
  if (!berjalan.length) return 'Tidak ada pesanan yang sedang dikerjakan.';
  const [terdekat] = berjalan.filter((o) => o.target_selesai).sort((a, b) => a.target_selesai.localeCompare(b.target_selesai));
  return `${berjalan.length} pesanan sedang berjalan.${terdekat ? ` ${berjalan.length > 1 ? 'Yang paling dekat, ' : ''}${terdekat.kode_resi}${berjalan.length > 1 ? ',' : ''} diperkirakan selesai ${formatTanggal(terdekat.target_selesai)}.` : ''}`;
}

function Memuat() {
  return (
    <div role="status" className="pesanan-kartu" data-berjalan>
      <span className="sr-only">Memuat pesanan</span>
      <div className="baju-pesanan" data-tahap-baju="0"><Busana jenis="kemeja" tahap={0} viewBox="-20 -24 440 440" className="pesanan-tunggu" /></div>
      <div className="pesanan-tunggu space-y-4 p-5 sm:p-6 lg:px-8">
        {['w-40 h-5', 'w-72 h-10', 'w-56 h-5', 'w-full h-16', 'w-2/3 h-11'].map((u) => <div key={u} className={`max-w-full rounded bg-slate-200 ${u}`} />)}
      </div>
    </div>
  );
}

function BelumAda() {
  return (
    <div className="pesanan-kartu" data-berjalan>
      <div className="baju-pesanan" data-tahap-baju="0"><Busana jenis="kemeja" tahap={0} viewBox="-20 -24 440 440" /></div>
      <div className="self-center p-5 sm:p-6 lg:px-8">
        <h2 className="font-display text-3xl font-bold tracking-tight lg:text-4xl">Belum ada pesanan</h2>
        <p className="mt-2 max-w-xl leading-relaxed text-slate-600">Setelah formulir pemesanan dikirim, pesanan muncul di sini lengkap dengan tahap produksi, tagihan, dan pengirimannya.</p>
        <Button size="lg" className="mt-5" component={Link} to="/pesan">Buat pesanan pertama</Button>
      </div>
    </div>
  );
}

export default function RiwayatPage() {
  const [params, setParams] = useSearchParams();
  const buka = params.get('buka');
  const bukaChat = useKabarStore((s) => s.bukaChat);
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { orders, error, fetchRiwayat } = usePesanan();
  const [search, setSearch] = useState('');
  const [saring, setSaring] = useState('Semua');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [siap, setSiap] = useState(false);

  const sudahMuat = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || (sudahMuat.current && !buka)) return;
    sudahMuat.current = true;
    fetchRiwayat()
      .then((daftar) => buka && setSelectedOrder(daftar?.find((o) => String(o.id) === buka) || null))
      .catch(() => {})
      .finally(() => setSiap(true));
  }, [isAuthenticated, fetchRiwayat, buka]);

  const segarkanDetail = () => fetchRiwayat()
    .then((daftar) => setSelectedOrder((lama) => daftar.find((o) => o.id === lama?.id) || null))
    .catch(() => {});

  const cobaLagi = () => {
    setSiap(false);
    fetchRiwayat().catch(() => {}).finally(() => setSiap(true));
  };

  const tutupDetail = () => {
    pindahkanBaju(selectedOrder?.id, '[role=dialog]', 'main', () => setSelectedOrder(null));
    if (buka) setParams({}, { replace: true });
  };

  const term = search.trim().toLowerCase();
  const cocok = orders.filter((o) => !term || [o.kode_resi, o.kategori_pakaian, o.jenis_bahan, o.warna_kain, o.status_pemesanan]
    .some((isi) => isi?.toLowerCase().includes(term)));
  const tampil = cocok.filter(SARINGAN[saring]).sort((a, b) => sedangBerjalan(b) - sedangBerjalan(a));
  const memuat = authLoading || !siap;

  return (
    <MainLayout activePage="/riwayat" fullWidth>
      <section aria-labelledby="riwayat-judul" className="border-b border-slate-200 bg-white">
        <div className={`${WADAH} pt-7 lg:pt-8`}>
          <h1 id="riwayat-judul" className="kata-muat font-display text-4xl font-bold tracking-tight text-slate-950 lg:text-5xl"><Kata>Pesanan saya</Kata></h1>
          <p className="mt-2 min-h-7 text-base leading-relaxed text-slate-700 lg:text-lg">
            {!memuat && orders.length > 0 && <span className="hero-rise block tabular-nums">{ringkasan(orders)}</span>}
          </p>
          <div className="flex min-h-16 flex-wrap lg:-mt-3 items-end justify-between gap-x-10 gap-y-3">
            {!memuat && orders.length > 0 && (
              <>
                <div role="group" aria-label="Saring pesanan" className="porto-saring">
                  {Object.entries(SARINGAN).map(([nama, lolos]) => {
                    const jumlah = cocok.filter(lolos).length;
                    if (nama === 'Dibatalkan' && !orders.some(lolos)) return null;
                    return <button key={nama} type="button" aria-pressed={saring === nama} onClick={() => setSaring(nama)}>{nama} <span className="tabular-nums">{jumlah}</span></button>;
                  })}
                </div>
                <div className="w-full pb-3 sm:w-80">
                  <Input type="search" id="cari-pesanan" aria-label="Cari pesanan" placeholder="Cari resi, pakaian, atau bahan" value={search} onChange={(e) => setSearch(e.target.value)} />
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      <section aria-label="Daftar pesanan" className={`${WADAH} py-6`}>
        {memuat ? <Memuat /> : error && !orders.length ? (
          <div role="alert" className="py-12">
            <h2 className="font-display text-3xl font-bold tracking-tight">Pesanan belum bisa dimuat</h2>
            <p className="mt-2 text-slate-700">{error}</p>
            <Button className="mt-5" onClick={cobaLagi}>Coba lagi</Button>
          </div>
        ) : !orders.length ? <BelumAda /> : !tampil.length ? (
          <div className="py-12">
            <h2 className="font-display text-3xl font-bold tracking-tight">Tidak ada pesanan yang cocok</h2>
            <p className="mt-2 text-slate-700">{term ? `Tidak ada hasil untuk "${search.trim()}"${saring === 'Semua' ? '' : ` di ${saring}`}.` : `Tidak ada pesanan di ${saring}.`}</p>
            <Button className="mt-5" variant="secondary" onClick={() => { setSearch(''); setSaring('Semua'); }}>Tampilkan semua pesanan</Button>
          </div>
        ) : (
          <ul className="grid gap-5">
            {tampil.map((order) => (
              <KartuPesanan key={order.id} order={order} onBuka={() => pindahkanBaju(order.id, 'main', '[role=dialog]', () => setSelectedOrder(order))} />
            ))}
          </ul>
        )}
      </section>

      {selectedOrder && (
        <DetailPesanan
          key={selectedOrder.id}
          order={selectedOrder}
          onClose={tutupDetail}
          onSaved={segarkanDetail}
          onTanya={(kalimat) => { tutupDetail(); bukaChat(kalimat); }}
        />
      )}
    </MainLayout>
  );
}
