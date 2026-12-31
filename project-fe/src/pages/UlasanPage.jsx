import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import Button from '../components/atoms/Button';
import Spinner from '../components/atoms/Spinner';
import IsiUlasan from '../components/molecules/IsiUlasan';
import RingkasanUlasan from '../components/molecules/RingkasanUlasan';
import { purnaJualService } from '../services/purnaJualService';

export default function UlasanPage() {
  const [page, setPage] = useState(1);
  const [ulasan, setUlasan] = useState([]);
  const [meta, setMeta] = useState(null);
  const [status, setStatus] = useState('memuat');
  const [percobaan, setPercobaan] = useState(0);

  useEffect(() => {
    let aktif = true;
    setStatus('memuat');
    purnaJualService.ulasanPublik({ page })
      .then((res) => {
        if (!aktif) return;
        setMeta(res.meta);
        // Ulasan baru bisa menggeser halaman, jadi yang sudah tampil tidak diulang.
        setUlasan((lama) => [...lama, ...res.data.filter((u) => !lama.some((l) => l.id === u.id))]);
        setStatus('siap');
      })
      .catch(() => aktif && setStatus('gagal'));
    return () => { aktif = false; };
  }, [page, percobaan]);

  return (
    <MainLayout>
      <div className="grid gap-8 py-4 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <h1 className="font-display text-3xl font-black tracking-tight text-slate-900">Ulasan pelanggan</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">Ditulis oleh pelanggan yang pesanannya sudah selesai.</p>
          {meta?.total > 0 && <RingkasanUlasan meta={meta} />}
        </div>
        <div className="lg:col-span-8">
          {ulasan.length > 0 && (
            <ul className="divide-y divide-slate-200 border-y border-slate-200">
              {ulasan.map((u) => <li key={u.id} className="py-5"><IsiUlasan ulasan={u} /></li>)}
            </ul>
          )}
          {status === 'siap' && !ulasan.length && (
            <p className="rounded-xl border border-slate-200 bg-white p-6 text-sm leading-6 text-slate-600">
              Belum ada ulasan. Hasil kerja kami bisa dilihat di <Link to="/portofolio" className="font-semibold text-slate-900 underline underline-offset-4">portofolio</Link>.
            </p>
          )}
          {status === 'memuat' && <div className="flex justify-center py-8"><Spinner size={28} label="Memuat ulasan..." /></div>}
          {status === 'gagal' && (
            <p role="alert" className="py-6 text-sm text-slate-700">
              Ulasan gagal dimuat. <button type="button" onClick={() => setPercobaan((n) => n + 1)} className="min-h-11 font-semibold text-slate-900 underline underline-offset-4">Coba lagi</button>
            </p>
          )}
          {status === 'siap' && meta.current_page < meta.last_page && (
            <div className="mt-5"><Button variant="outline" size="lg" onClick={() => setPage(page + 1)}>Ulasan berikutnya</Button></div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
