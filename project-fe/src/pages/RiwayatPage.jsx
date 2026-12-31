import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import Button from '../components/atoms/Button';
import Spinner from '../components/atoms/Spinner';
import StatusBadge from '../components/molecules/StatusBadge';
import DetailPesanan from '../components/organisms/DetailPesanan';
import { StatusKlaim } from '../components/molecules/RincianKlaim';
import Input from '../components/atoms/Input';
import { useAuth } from '../hooks/useAuth';
import { useKabarStore } from '../stores/kabarStore';
import { usePesanan } from '../hooks/usePesanan';
import { formatDateIndo, keteranganSelesai } from '../utils/formatters';
import ListAltOutlinedIcon from '@mui/icons-material/ListAltOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';

function WaktuSelesai({ order }) {
  const selesai = keteranganSelesai(order);
  if (!selesai) return null;
  return (
    <div className="text-sm">
      <span className="text-slate-600">{selesai.label}: </span>
      <strong className="font-semibold text-slate-900 tabular-nums">{selesai.nilai}</strong>
      {selesai.catatan && <p className="text-slate-600 break-words">{selesai.catatan}</p>}
    </div>
  );
}

export default function RiwayatPage() {
  const [params, setParams] = useSearchParams();
  const buka = params.get('buka');
  const bukaChat = useKabarStore((s) => s.bukaChat);
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { orders, loading, error, fetchRiwayat } = usePesanan();
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const sudahMuat = useRef(false);

  useEffect(() => {
    if (!isAuthenticated || (sudahMuat.current && !buka)) return;
    sudahMuat.current = true;
    fetchRiwayat()
      .then((daftar) => buka && setSelectedOrder(daftar?.find((o) => String(o.id) === buka) || null))
      .catch(() => {});
  }, [isAuthenticated, fetchRiwayat, buka]);

  const segarkanDetail = () => fetchRiwayat()
    .then((daftar) => setSelectedOrder((lama) => daftar.find((o) => o.id === lama?.id) || null))
    .catch(() => {});

  const tutupDetail = () => {
    setSelectedOrder(null);
    if (buka) setParams({}, { replace: true });
  };

  if (authLoading) {
    return (
      <MainLayout>
        <div className="py-20 flex justify-center">
          <Spinner size={32} label="Memverifikasi autentikasi..." />
        </div>
      </MainLayout>
    );
  }

  const filteredOrders = orders.filter((o) => {
    if (!search.trim()) return true;
    const term = search.toLowerCase();
    return (
      o.kode_resi?.toLowerCase().includes(term) ||
      o.kategori_pakaian?.toLowerCase().includes(term) ||
      o.jenis_bahan?.toLowerCase().includes(term) ||
      o.status_pemesanan?.toLowerCase().includes(term)
    );
  });

  return (
    <MainLayout activePage="/riwayat">
      {/* Header */}
      <section className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-2xs font-extrabold uppercase tracking-widest text-amber-700">
            Portal Pelanggan
          </span>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight mt-1 font-display">
            Riwayat Pemesanan Busana
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            Daftar seluruh pesanan Anda yang terdaftar pada sistem CV Ristrich Garment.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/pesan">
            <Button variant="accent" size="sm" className="font-bold">
              <AddCircleOutlineOutlinedIcon sx={{ fontSize: 16, mr: 1 }} />
              Buat Pesanan Baru
            </Button>
          </Link>
        </div>
      </section>

      {/* Filter & Search */}
      <section className="mb-6">
        <div className="max-w-md">
          <Input
            placeholder="Cari berdasarkan kode resi, bahan, atau status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="text-xs"
          />
        </div>
      </section>

      {/* Orders List / Table */}
      <section className="mb-16">
        {loading ? (
          <div className="py-20 bg-white rounded-2xl border border-slate-200 flex justify-center">
            <Spinner size={32} label="Memuat riwayat pesanan dari server..." />
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 text-rose-800 p-6 rounded-2xl text-xs text-center">
            {error}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-slate-500 shadow-xs">
            <ListAltOutlinedIcon sx={{ fontSize: 44, color: '#cbd5e1', mb: 1 }} />
            <h3 className="text-sm font-bold text-slate-800 mt-2">
              Belum Ada Riwayat Pesanan
            </h3>
            <p className="text-2xs text-slate-500 mt-1 max-w-sm mx-auto">
              Anda belum melakukan pemesanan konveksi atau tidak ada hasil yang cocok dengan kata kunci pencarian.
            </p>
            <div className="mt-4">
              <Link to="/pesan">
                <Button variant="accent" size="sm">
                  Kirim Pesanan Pertama
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5 hover:border-slate-300 transition-all"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono font-black text-sm sm:text-base text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md">
                      {order.kode_resi}
                    </span>
                    <StatusBadge status={order.status_pemesanan} />
                    <span className="text-2xs text-slate-400">
                      {formatDateIndo(order.created_at || order.tanggal_masuk)}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-slate-900 font-display">
                      {order.kategori_pakaian}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Bahan: <strong className="text-slate-800">{order.jenis_bahan}</strong> | Warna: <strong className="text-slate-800">{order.warna_kain || '-'}</strong>
                    </p>
                  </div>

                  <WaktuSelesai order={order} />

                  {order.tagihan && (
                    <p className="text-sm text-slate-600">
                      Pembayaran: <strong className="font-semibold text-slate-900">{order.tagihan.status}</strong>
                    </p>
                  )}

                  {order.garansi?.[0] && (
                    <p className="flex flex-wrap items-center gap-2 text-sm text-slate-600">
                      Garansi: <StatusKlaim status={order.garansi[0].status} />
                    </p>
                  )}

                  {/* Size Matrix Breakdown */}
                  {order.rincian_ukuran && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {Object.entries(order.rincian_ukuran).map(([sz, qty]) => {
                        if (!qty || Number(qty) <= 0) return null;
                        return (
                          <span
                            key={sz}
                            className="rounded-md border border-slate-300 px-2 text-[13px] leading-6 tabular-nums"
                          >
                            <span className="uppercase text-slate-600">{sz}</span>{' '}
                            <span className="font-semibold text-slate-900">{qty}</span>
                          </span>
                        );
                      })}
                      <span className="ml-1 text-[13px] font-semibold text-slate-900 tabular-nums">
                        Total {order.total_pcs} pcs
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 self-start md:self-center shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedOrder(order)}
                    className="gap-1 text-slate-700"
                  >
                    <VisibilityOutlinedIcon sx={{ fontSize: 15 }} />
                    <span>{order.bisa_ulas && !order.ulasan ? 'Detail dan ulasan' : 'Detail'}</span>
                  </Button>

                  {['Selesai', 'Dibatalkan'].includes(order.status_pemesanan) && (
                    <Button variant="outline" size="sm" component={Link} to={`/pesan?ulang=${order.id}`}>Pesan lagi</Button>
                  )}

                  <Link to={`/lacak?resi=${encodeURIComponent(order.kode_resi)}`}>
                    <Button variant="accent" size="sm" className="gap-1 font-bold">
                      <LocalShippingOutlinedIcon sx={{ fontSize: 15 }} />
                      <span>Lacak Resi</span>
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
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

