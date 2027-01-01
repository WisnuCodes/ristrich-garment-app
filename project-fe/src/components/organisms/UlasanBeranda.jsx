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
    <section aria-labelledby="ulasan-title" className="overflow-clip bg-white py-20 text-slate-950 lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-4">
          <h2 id="ulasan-title" className="kata-gulir font-display text-3xl font-bold tracking-tight lg:text-5xl lg:leading-[1.1]"><Kata>Kata pelanggan</Kata></h2>
          <RingkasanUlasan meta={hasil.meta} />
          {hasil.meta.total > hasil.data.length && (
            <Link to="/ulasan" className="mt-3 inline-flex min-h-[44px] items-center text-sm font-semibold text-slate-900 underline decoration-amber-500 decoration-2 underline-offset-4 hover:decoration-slate-900">
              Baca semua ulasan
            </Link>
          )}
        </div>
        <ul className="space-y-6 self-center lg:col-span-8">
          {hasil.data.map((u) => <li key={u.id} className="ulasan-label"><IsiUlasan ulasan={u} besar /></li>)}
        </ul>
      </div>
    </section>
  );
}
