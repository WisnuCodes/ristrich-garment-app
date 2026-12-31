import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminButton from '../../components/atoms/AdminButton';
import AdminLayout from '../../components/templates/AdminLayout';
import StatusBadge from '../../components/molecules/StatusBadge';
import Spinner from '../../components/atoms/Spinner';
import { pesananService } from '../../services/pesananService';
import { formatDateIndo, getStatusTheme } from '../../utils/formatters';
import ArrowForwardOutlinedIcon from '@mui/icons-material/ArrowForwardOutlined';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    async function loadStats() {
      setLoading(true);
      setError(null);
      try {
        const res = await pesananService.getDashboardStats();
        if (isMounted) {
          setData(res.data);
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.response?.data?.message || 'Gagal memuat ringkasan dashboard.');
          setLoading(false);
        }
      }
    }
    loadStats();
    return () => { isMounted = false; };
  }, []);

  const orders = data?.pesanan_terbaru || [];
  const statuses = Object.entries(data?.status_breakdown || {});

  return (
    <AdminLayout title="Dashboard">
      <header className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ringkasan produksi</h1>
          <p className="mt-1 text-sm text-slate-600">Seluruh pesanan dan progres pengerjaan di workshop.</p>
        </div>
        <AdminButton as={Link} to="/admin/pesanan" variant="primary">
          Kelola pesanan <ArrowForwardOutlinedIcon />
        </AdminButton>
      </header>
      {loading ? <Spinner label="Memuat ringkasan produksi..." /> : error ? (
        <p role="alert" className="text-rose-800">{error}</p>
      ) : data && (
        <div className="space-y-6">
          <dl className="grid grid-cols-2 xl:grid-cols-4 gap-3">
            {[
              ['Total pesanan', data.total_pesanan],
              ['Pesanan aktif', data.pesanan_aktif],
              ['Produksi (pcs)', data.total_pcs_produksi],
              ['Pelanggan', data.total_pelanggan],
            ].map(([name, value], index) => (
              <div key={name} className={`p-3 sm:p-5 rounded-xl ${index === 0 ? 'bg-slate-900 text-white' : 'bg-slate-50 border border-slate-200'}`}>
                <dt className="text-sm font-medium">{name}</dt>
                <dd className="mt-2 font-mono text-xl sm:text-3xl font-semibold break-words">{value?.toLocaleString('id-ID') ?? '–'}</dd>
              </div>
            ))}
          </dl>
          <section className="border border-slate-200 rounded-xl p-4 sm:p-5">
            <h2 className="text-lg font-semibold">Status pesanan</h2>
            <div aria-hidden="true" className="flex h-3 my-5 gap-0.5 rounded overflow-hidden">
              {statuses.map(([status, count]) => (
                <div key={status} style={{ flex: Number(count) }} className={getStatusTheme(status).dot} />
              ))}
            </div>
            <ul className="grid gap-4 grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-7">
              {statuses.map(([status, count]) => {
                const theme = getStatusTheme(status);
                return (
                  <li key={status} className="flex flex-col">
                    <span className="flex items-center gap-2 text-sm text-slate-700 mb-1">
                      <span className={`shrink-0 h-2 w-2 rounded-sm ${theme.dot}`} />
                      {theme.label}
                    </span>
                    <strong className="mt-auto pl-4 text-lg font-mono font-semibold">{count}</strong>
                  </li>
                );
              })}
            </ul>
          </section>
          {data.stok_menipis?.length > 0 && (
            <section className="border border-amber-300 bg-amber-50 rounded-xl p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h2 className="text-lg font-semibold">Stok menipis</h2>
                <AdminButton as={Link} to="/admin/stok?menipis=1" variant="link">
                  Atur stok <ArrowForwardOutlinedIcon />
                </AdminButton>
              </div>
              <ul className="grid gap-x-8 sm:grid-cols-2 xl:grid-cols-3">
                {data.stok_menipis.slice(0, 6).map(({ id, nama, tersedia }) => (
                  <li key={id} className="flex justify-between gap-3 border-t border-amber-200 py-2.5 text-sm">
                    {nama}
                    <strong className={`shrink-0 font-mono ${tersedia === 0 ? 'text-rose-800' : ''}`}>{tersedia === 0 ? 'Habis' : `${tersedia} pcs`}</strong>
                  </li>
                ))}
              </ul>
              {data.stok_menipis.length > 6 && <p className="mt-2 text-sm text-slate-700">Dan {data.stok_menipis.length - 6} bahan lain.</p>}
            </section>
          )}
          <section>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h2 className="text-lg font-semibold">Pesanan terbaru</h2>
              <AdminButton as={Link} to="/admin/pesanan" variant="link">
                Lihat semua <ArrowForwardOutlinedIcon />
              </AdminButton>
            </div>
            {!orders.length ? <p className="py-8 text-center text-slate-600">Belum ada pesanan masuk.</p> : (
              <div className="border border-slate-200 rounded-xl overflow-hidden">
                <table aria-label="Pesanan terbaru" className="block xl:table w-full text-left text-sm">
                  <thead className="hidden xl:table-header-group bg-slate-50 text-slate-600">
                    <tr>
                      {['Nomor resi', 'Pelanggan', 'Kategori dan bahan', 'Jumlah', 'Status', 'Tanggal masuk'].map(label => (
                        <th key={label} className="p-3 font-medium">{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="block xl:table-row-group divide-y divide-slate-200">
                    {orders.map(order => (
                      <tr key={order.id} className="flex flex-wrap items-center justify-between gap-2 p-4 xl:table-row hover:bg-slate-50 [&>td]:break-words xl:[&>td]:p-3">
                        <td className="font-mono text-xs font-semibold">{order.kode_resi}</td>
                        <td className="w-full xl:w-auto font-semibold">
                          {order.pelanggan?.name || 'Pelanggan'}
                          <div className="font-mono text-xs font-normal text-slate-600">{order.pelanggan?.phone_number}</div>
                        </td>
                        <td className="w-full xl:w-auto">{order.kategori_pakaian}
                          <div className="text-xs text-slate-600">{order.jenis_bahan}</div>
                        </td>
                        <td className="font-mono text-xs whitespace-nowrap">{order.total_pcs} pcs</td>
                        <td><StatusBadge status={order.status_pemesanan} /></td>
                        <td className="text-xs font-mono text-slate-600">{formatDateIndo(order.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </AdminLayout>
  );
}
