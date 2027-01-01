import { lazy } from 'react';
import { create } from 'zustand';
import './tunggu.css';

const useMuat = create(() => ({ jumlah: 0 }));
const tambah = (n) => queueMicrotask(() => useMuat.setState((s) => ({ jumlah: s.jumlah + n })));

/** lazy() yang ikut menyalakan benang muat. Router menahan halaman lama sampai berkasnya siap, jadi perlu ada tanda. */
export const malas = (ambil) => lazy(() => {
  tambah(1);
  return ambil().finally(() => tambah(-1));
});

export default function BenangMuat() {
  const jalan = useMuat((s) => s.jumlah > 0);
  return <div aria-hidden="true" className="benang-muat" data-jalan={jalan || undefined} />;
}
