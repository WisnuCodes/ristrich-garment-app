import Kata from '../atoms/Kata';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import IsiUlasan from '../molecules/IsiUlasan';
import RingkasanUlasan from '../molecules/RingkasanUlasan';
import { purnaJualService } from '../../services/purnaJualService';

/** Hanya tampil jika sudah ada ulasan asli dari pesanan selesai. */
export default function UlasanBeranda() {
  const [hasil, setHasil] = useState(null);

  useEffect(() => {
    let aktif = true;
    purnaJualService.ulasanPublik({ per_page: 3 }).then((res) => aktif && setHasil(res)).catch(() => {});
    return () => { aktif = false; };
  }, []);

  if (!hasil?.data.length) return null;

  return (
    <section aria-labelledby="ulasan-title" className="grid gap-8 lg:grid-cols-12 lg:gap-16">
      <div className="lg:col-span-4">
        <h2 id="ulasan-title" className="kata-gulir font-display text-3xl font-bold tracking-tight text-slate-950 lg:text-4xl"><Kata>Kata pelanggan</Kata></h2>
        <RingkasanUlasan meta={hasil.meta} />
        {hasil.meta.total > hasil.data.length && (
          <Link to="/ulasan" className="mt-3 inline-flex min-h-[44px] items-center text-sm font-semibold text-slate-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-900">
            Baca semua ulasan
          </Link>
        )}
      </div>
      <ul className="divide-y divide-slate-200 border-y border-slate-200 lg:col-span-8">
        {hasil.data.map((u) => <li key={u.id} className="py-5"><IsiUlasan ulasan={u} /></li>)}
      </ul>
    </section>
  );
}
