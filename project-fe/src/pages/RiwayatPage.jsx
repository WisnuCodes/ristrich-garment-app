import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import Button from '../components/atoms/Button';
import Spinner from '../components/atoms/Spinner';
import StatusBadge from '../components/molecules/StatusBadge';
import DokumenPesanan from '../components/molecules/DokumenPesanan';
import GaransiPesanan from '../components/organisms/GaransiPesanan';
import UlasanPesanan from '../components/organisms/UlasanPesanan';
import { StatusKlaim } from '../components/molecules/RincianKlaim';
import Input from '../components/atoms/Input';
import { useAuth } from '../hooks/useAuth';
import { useKabarStore } from '../stores/kabarStore';
import { usePesanan } from '../hooks/usePesanan';
import { waLink } from '../constants/kontak';
import { pesananService } from '../services/pesananService';
import { formatDateIndo, formatTanggal, cekResiLink, keteranganPengiriman, keteranganSelesai } from '../utils/formatters';
import { formatRupiah } from '../constants/orderOptions';
import ListAltOutlinedIcon from '@mui/icons-material/ListAltOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import AddCircleOutlineOutlinedIcon from '@mui/icons-material/AddCircleOutlineOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';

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

function Tagihan({ order }) {
  const { harga_final, dp_nominal, dp_tanggal, lunas_tanggal, sisa, status } = order.tagihan;
  const baris = [
    ['Harga final', formatRupiah(harga_final)],
    (dp_tanggal || !lunas_tanggal) && ['DP 50%', formatRupiah(dp_nominal), dp_tanggal && `Diterima ${formatTanggal(dp_tanggal)}`],
    lunas_tanggal ? ['Pelunasan', 'Lunas', `Diterima ${formatTanggal(lunas_tanggal)}`] : ['Sisa tagihan', formatRupiah(sisa)],
  ].filter(Boolean);

  return (
    <section aria-labelledby="tagihan-judul" className="text-sm">
      <div className="flex items-baseline justify-between gap-3">
        <h3 id="tagihan-judul" className="font-bold text-slate-900">Tagihan</h3>
        <strong className={lunas_tanggal ? 'text-emerald-800' : 'text-amber-900'}>{status}</strong>
      </div>
      <dl className="mt-2 space-y-1.5 tabular-nums">
        {baris.map(([label, nilai, catatan]) => (
          <div key={label} className="flex justify-between gap-4">
            <dt className="text-slate-600">{label}</dt>
            <dd className="text-right font-semibold text-slate-900">
              {nilai}
              {catatan && <span className="block text-xs font-normal text-slate-600">{catatan}</span>}
            </dd>
          </div>
        ))}
      </dl>
      {!lunas_tanggal && order.status_pemesanan !== 'Dibatalkan' && (
        <p className="mt-2 text-slate-600">
          {dp_tanggal ? 'Pelunasan dibayar setelah pakaian lolos QC dan siap dikirim. ' : 'DP dibayar saat pesanan disepakati. '}
          <a
            className="font-semibold text-slate-900 underline underline-offset-4"
            href={waLink(`Halo CV Ristrich Garment, saya ingin menanyakan pembayaran pesanan ${order.kode_resi}.`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Tanya cara pembayaran
          </a>
        </p>
      )}
    </section>
  );
}

export default function RiwayatPage() {
  const [params, setParams] = useSearchParams();
  const buka = params.get('buka');
  const bukaChat = useKabarStore((s) => s.bukaChat);
  const { isPelanggan, isAuthenticated, isLoading: authLoading } = useAuth();
  const { orders, loading, error, fetchRiwayat } = usePesanan();
  const [search, setSearch] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [gagalUnduh, setGagalUnduh] = useState(false);

  const unduhDesain = async (order) => {
    setGagalUnduh(false);
    try {
      await pesananService.unduhDesain(order);
    } catch {
      setGagalUnduh(true);
    }
  };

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
                            className="inline-flex items-center gap-1 text-3xs font-mono bg-slate-50 border border-slate-200/80 px-2 py-0.5 rounded text-slate-700"
                          >
                            <span className="font-bold uppercase text-slate-500">{sz}:</span>
                            <span className="font-bold text-slate-900">{qty}</span>
                          </span>
                        );
                      })}
                      <span className="text-3xs font-bold text-slate-900 bg-amber-100 text-amber-900 px-2 py-0.5 rounded ml-1 font-mono">
                        Total {order.total_pcs} pcs
                      </span>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 self-start md:self-center shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => { setGagalUnduh(false); setSelectedOrder(order); }}
                    className="gap-1 text-slate-700"
                  >
                    <VisibilityOutlinedIcon sx={{ fontSize: 15 }} />
                    <span>{order.bisa_ulas && !order.ulasan ? 'Detail dan ulasan' : 'Detail'}</span>
                  </Button>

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

      {/* Detail Dialog */}
      <Dialog
        open={Boolean(selectedOrder)}
        onClose={tutupDetail}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: { borderRadius: '16px', padding: '16px' },
        }}
      >
        {selectedOrder && (
          <div>
            <DialogTitle sx={{ px: 2, py: 1, fontWeight: 800, fontSize: '1.125rem' }}>
              Detail Pesanan: {selectedOrder.kode_resi}
            </DialogTitle>
            <DialogContent sx={{ px: 2, py: 2 }}>
              <div className="space-y-4 text-xs">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="text-slate-500">Status Pemesanan</span>
                  <StatusBadge status={selectedOrder.status_pemesanan} />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <span className="text-3xs uppercase tracking-wider text-slate-400 block font-bold">Kategori</span>
                    <span className="font-semibold text-slate-900">{selectedOrder.kategori_pakaian}</span>
                  </div>
                  <div>
                    <span className="text-3xs uppercase tracking-wider text-slate-400 block font-bold">Bahan Kain</span>
                    <span className="font-semibold text-slate-900">{selectedOrder.jenis_bahan}</span>
                  </div>
                  <div>
                    <span className="text-3xs uppercase tracking-wider text-slate-400 block font-bold">Warna Kain</span>
                    <span className="font-semibold text-slate-900">{selectedOrder.warna_kain || '-'}</span>
                  </div>
                  <div>
                    <span className="text-3xs uppercase tracking-wider text-slate-400 block font-bold">Total Kuantitas</span>
                    <span className="font-mono font-bold text-slate-900">{selectedOrder.total_pcs} pcs</span>
                  </div>
                </div>

                <WaktuSelesai order={selectedOrder} />

                {selectedOrder.tagihan && <Tagihan order={selectedOrder} />}

                <DokumenPesanan order={selectedOrder} />

                {!selectedOrder.tagihan && selectedOrder.estimasi_total > 0 && selectedOrder.status_pemesanan !== 'Dibatalkan' && (
                  <div className="text-sm">
                    <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 tabular-nums">
                      <dt className="text-slate-600">Perkiraan per pcs</dt>
                      <dd className="text-right text-slate-900">{formatRupiah(selectedOrder.estimasi_harga_satuan)}</dd>
                      <dt className="text-slate-600">Perkiraan total</dt>
                      <dd className="text-right font-bold text-slate-900">{formatRupiah(selectedOrder.estimasi_total)}</dd>
                      <dt className="text-slate-600">Perkiraan DP 50%</dt>
                      <dd className="text-right text-slate-900">{formatRupiah(Math.ceil(selectedOrder.estimasi_total / 2))}</dd>
                    </dl>
                    <p className="mt-2 text-slate-600">
                      Harga final ditetapkan admin. DP dibayar saat pesanan disepakati, sisanya setelah pakaian lolos QC dan siap dikirim.
                    </p>
                  </div>
                )}

                {selectedOrder.catatan_pesanan && (
                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span className="text-3xs uppercase tracking-wider text-slate-500 block font-bold mb-1">Catatan Pemesan</span>
                    <p className="text-slate-700 leading-relaxed">{selectedOrder.catatan_pesanan}</p>
                  </div>
                )}

                <div className="text-sm">
                  <h3 className="font-bold text-slate-900">Pengiriman</h3>
                  <p className="mt-1 text-slate-700">{keteranganPengiriman(selectedOrder)}</p>
                  {selectedOrder.nomor_resi_ekspedisi && (
                    <p className="text-slate-700">
                      Resi ekspedisi: <strong className="tabular-nums select-all break-all">{selectedOrder.nomor_resi_ekspedisi}</strong>
                      {' '}
                      <a
                        className="inline-block font-semibold text-slate-900 underline underline-offset-4"
                        href={cekResiLink(selectedOrder.nomor_resi_ekspedisi)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Lacak paket di cekresi.com
                      </a>
                    </p>
                  )}
                  {selectedOrder.alamat_pengiriman && (
                    <p className="mt-1 text-slate-600 break-words whitespace-pre-line">
                      {selectedOrder.nama_penerima}, {selectedOrder.telepon_penerima}
                      <br />
                      {selectedOrder.alamat_pengiriman}
                    </p>
                  )}
                </div>

                <GaransiPesanan order={selectedOrder} onSaved={segarkanDetail} />
                <UlasanPesanan order={selectedOrder} onSaved={segarkanDetail} />

                {selectedOrder.file_desain && (
                  <div>
                    <Button variant="outline" size="sm" onClick={() => unduhDesain(selectedOrder)}>
                      Unduh desain
                    </Button>
                    {gagalUnduh && <p role="alert" className="mt-2 text-sm text-rose-800">Desain gagal diunduh. Coba lagi.</p>}
                  </div>
                )}
              </div>
            </DialogContent>
            <div className="px-2 pt-2 flex justify-end gap-2">
              {isPelanggan && (
                <Button
                  size="sm"
                  onClick={() => {
                    tutupDetail();
                    bukaChat(`Halo Admin, saya ingin menanyakan pesanan ${selectedOrder.kode_resi}: `);
                  }}
                >
                  Tanya lewat chat
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={tutupDetail}>
                Tutup
              </Button>
            </div>
          </div>
        )}
      </Dialog>
    </MainLayout>
  );
}

