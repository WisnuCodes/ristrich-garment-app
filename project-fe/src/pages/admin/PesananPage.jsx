import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdminLayout from '../../components/templates/AdminLayout';
import AdminOrderTable from '../../components/organisms/AdminOrderTable';
import AdminButton from '../../components/atoms/AdminButton';
import PindahHalaman from '../../components/molecules/PindahHalaman';
import { useKabarBaru } from '../../hooks/useKabarBaru';
import { pesananService } from '../../services/pesananService';

export default function PesananPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [params] = useSearchParams();
  const cari = params.get('cari') || '';
  const [filters, setFilters] = useState({ status: params.get('status') || 'Semua', search: cari, dari: '', sampai: '', page: 1 });
  const [total, setTotal] = useState(null);
  const [perStatus, setPerStatus] = useState(null);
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
        setPerStatus(res.meta?.per_status ?? null);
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

  const refresh = useCallback(() => setRevision(prev => prev + 1), []);
  useKabarBaru(refresh);

  return (
    <AdminLayout activeTab="pesanan" title="Pesanan">
      <header className="mb-4">
        <h1 className="text-2xl font-bold tracking-tight">Daftar pesanan</h1>
        <p className="mt-1 text-base text-slate-700">Periksa desain, konfirmasi pesanan baru, dan perbarui status produksi.</p>
      </header>

      {error && <p role="alert" className="mb-4 flex flex-wrap items-center gap-3 text-sm text-rose-800">{error} <AdminButton compact onClick={refresh}>Coba lagi</AdminButton></p>}
      <AdminOrderTable
        orders={error ? [] : orders}
        loading={loading}
        filters={filters}
        total={error ? null : total}
        perStatus={perStatus}
        onFilter={change => setFilters(prev => ({ ...prev, ...change, page: 1 }))}
        onOrderUpdated={refresh}
      />
      <PindahHalaman label="Halaman pesanan" page={filters.page} last={lastPage} disabled={loading}
        onPage={page => setFilters({ ...filters, page })} />
    </AdminLayout>
  );
}
