import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdminLayout from '../../components/templates/AdminLayout';
import AdminOrderTable from '../../components/organisms/AdminOrderTable';
import AdminButton from '../../components/atoms/AdminButton';
import PindahHalaman from '../../components/molecules/PindahHalaman';
import { pesananService } from '../../services/pesananService';

export default function PesananPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [params] = useSearchParams();
  const cari = params.get('cari') || '';
  const [filters, setFilters] = useState({ status: params.get('status') || 'Semua', search: cari, dari: '', sampai: '', page: 1 });
  const [total, setTotal] = useState(null);
  const [lastPage, setLastPage] = useState(1);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError(null);
    const timer = setTimeout(async () => {
      try {
        const res = await pesananService.getAdminPesanan(filters);
        if (!current) return;
        const last = res.meta?.last_page || 1;
        setLastPage(last);
        setTotal(res.meta?.total ?? null);
        if (filters.page > last) {
          setFilters(prev => ({ ...prev, page: last }));
        } else {
          setOrders(res.data || []);
        }
      } catch (err) {
        if (current) setError(Object.values(err.response?.data?.errors || {})[0]?.[0] || 'Gagal memuat daftar pesanan.');
      } finally {
        if (current) setLoading(false);
      }
    }, filters.search ? 250 : 0);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [filters, revision]);

  useEffect(() => {
    if (cari) setFilters({ status: 'Semua', search: cari, dari: '', sampai: '', page: 1 });
  }, [cari]);

  const refresh = () => setRevision(prev => prev + 1);

  return (
    <AdminLayout activeTab="pesanan" title="Manajemen Pesanan Masuk">
      <div className="pb-6 mb-6 border-b border-slate-200">
        <h1 className="text-2xl font-bold tracking-tight">Daftar pesanan</h1>
          <p className="mt-1 text-sm text-slate-600">Periksa desain, konfirmasi pesanan baru, dan perbarui status produksi.</p>
      </div>

      {error && <p role="alert">{error} <AdminButton onClick={refresh}>Coba lagi</AdminButton></p>}
      <AdminOrderTable
        orders={loading || error ? [] : orders}
        loading={loading}
        filters={filters}
        total={error ? null : total}
        onFilter={change => setFilters(prev => ({ ...prev, ...change, page: 1 }))}
        onOrderUpdated={refresh}
      />
      <PindahHalaman label="Halaman pesanan" page={filters.page} last={lastPage} disabled={loading}
        onPage={page => setFilters({ ...filters, page })} />
    </AdminLayout>
  );
}
