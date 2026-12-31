import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdminLayout from '../../components/templates/AdminLayout';
import AdminButton from '../../components/atoms/AdminButton';
import Spinner from '../../components/atoms/Spinner';
import Pemberitahuan from '../../components/molecules/Pemberitahuan';
import GrafikOmzet from '../../components/molecules/GrafikOmzet';
import { IkonUnduh } from '../../components/atoms/ikon';
import { formatRupiah } from '../../constants/orderOptions';
import { pesananService, simpanBerkas } from '../../services/pesananService';
import { namaBulan } from '../../utils/formatters';

const KOLOM = [['pesanan', 'Pesanan'], ['pcs', 'Pcs'], ['omzet', 'Omzet'], ['uang_masuk', 'Uang masuk']];
const angka = (kolom, n) => (kolom === 'omzet' || kolom === 'uang_masuk' ? formatRupiah(n) : n.toLocaleString('id-ID'));

export default function LaporanPage() {
  const [params, setParams] = useSearchParams();
  const tahun = params.get('tahun') || undefined;
  const [data, setData] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState(null);

  const muat = useCallback(async (sinyal) => {
    setMemuat(true);
    setError(null);
    try {
      const res = await pesananService.getLaporan(tahun);
      if (!sinyal?.batal) setData(res.data);
    } catch (err) {
      if (!sinyal?.batal) setError(err.response?.data?.message || 'Laporan belum bisa dimuat.');
    } finally {
      if (!sinyal?.batal) setMemuat(false);
    }
  }, [tahun]);

  useEffect(() => {
    const sinyal = { batal: false };
    muat(sinyal);
    return () => { sinyal.batal = true; };
  }, [muat]);

  const total = Object.fromEntries(KOLOM.map(([k]) => [k, data?.bulan.reduce((n, b) => n + b[k], 0)]));

  // Baris sep= membuat Excel membagi kolomnya dengan benar di pengaturan bahasa apa pun.
  const unduh = () => {
    const baris = [
      ['Bulan', ...KOLOM.map(([, label]) => label)],
      ...data.bulan.map((b) => [namaBulan(b.bulan), ...KOLOM.map(([k]) => b[k])]),
      ['Total', ...KOLOM.map(([k]) => total[k])],
    ];
    simpanBerkas(new Blob([['sep=;', ...baris.map((b) => b.join(';'))].join('\r\n')], { type: 'text/csv' }), `Laporan-penjualan-${data.tahun}.csv`);
  };

  return (
    <AdminLayout activeTab="laporan" title="Laporan penjualan">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl">
          <h1 className="text-2xl font-bold tracking-tight">Laporan penjualan</h1>
          <p className="mt-1 text-sm text-slate-600">Dihitung dari harga final. Pesanan yang batal atau belum diberi harga final tidak ikut.</p>
        </div>
        {data && (
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              Tahun
              <select value={data.tahun} onChange={(e) => setParams({ tahun: e.target.value })}
                className="min-h-11 rounded-lg border border-slate-500 bg-white px-3 text-sm font-semibold tabular-nums">
                {[...new Set([data.tahun, ...data.pilihan_tahun])].sort((a, b) => b - a).map((t) => <option key={t}>{t}</option>)}
              </select>
            </label>
            <AdminButton onClick={unduh}><IkonUnduh /> Unduh untuk Excel</AdminButton>
          </div>
        )}
      </header>

      {error && (
        <div className="mb-6">
          <Pemberitahuan>{error} <button type="button" onClick={() => muat()} className="min-h-6 px-2 font-semibold underline underline-offset-4">Coba lagi</button></Pemberitahuan>
        </div>
      )}
      {!data ? memuat && <Spinner label="Memuat laporan..." /> : (
        <div aria-busy={memuat} className={`space-y-6 transition-opacity ${memuat ? 'opacity-60' : ''}`}>
          <dl className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
            {[
              ['Omzet', total.omzet, `Pesanan masuk tahun ${data.tahun}`],
              ['Uang masuk', total.uang_masuk, `DP dan pelunasan tahun ${data.tahun}`],
              ['Sisa tagihan', data.sisa_tagihan, 'Semua pesanan yang belum lunas'],
              ['Rata-rata per pesanan', total.pesanan ? Math.round(total.omzet / total.pesanan) : 0, `Dari ${total.pesanan.toLocaleString('id-ID')} pesanan`],
            ].map(([label, nilai, ket], i) => (
              <div key={label} className={`rounded-xl p-4 sm:p-5 ${i === 0 ? 'bg-slate-900 text-white' : 'border border-slate-200 bg-slate-50'}`}>
                <dt className="text-sm font-medium">{label}</dt>
                <dd className="mt-2 text-2xl font-semibold tracking-tight">{formatRupiah(nilai)}</dd>
                <dd className={`mt-1 text-xs ${i === 0 ? 'text-slate-300' : 'text-slate-600'}`}>{ket}</dd>
              </div>
            ))}
          </dl>

          <section aria-labelledby="omzet-judul" className="rounded-xl border border-slate-200 p-4 sm:p-5">
            <h2 id="omzet-judul" className="mb-4 text-lg font-semibold">Omzet per bulan</h2>
            {total.omzet > 0
              ? <GrafikOmzet key={data.tahun} data={data.bulan} />
              : <p className="py-10 text-center text-sm text-slate-600">Belum ada pesanan dengan harga final di tahun {data.tahun}.</p>}
          </section>

          <div className="grid items-start gap-6 xl:grid-cols-[1.5fr_1fr]">
            <section aria-labelledby="rincian-judul" className="min-w-0">
              <h2 id="rincian-judul" className="mb-3 text-lg font-semibold">Rincian per bulan</h2>
              <div className="overflow-x-auto rounded-xl border border-slate-200">
                <table className="w-full text-sm tabular-nums">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="p-3 text-left font-medium">Bulan</th>
                      {KOLOM.map(([k, label]) => <th key={k} className="whitespace-nowrap p-3 text-right font-medium">{label}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.bulan.map((b) => (
                      <tr key={b.bulan}>
                        <th scope="row" className="whitespace-nowrap p-3 text-left font-medium">{namaBulan(b.bulan)}</th>
                        {KOLOM.map(([k]) => <td key={k} className={`whitespace-nowrap p-3 text-right ${b[k] ? '' : 'text-slate-500'}`}>{angka(k, b[k])}</td>)}
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="border-t-2 border-slate-300 font-semibold">
                    <tr>
                      <th scope="row" className="p-3 text-left">Total</th>
                      {KOLOM.map(([k]) => <td key={k} className="whitespace-nowrap p-3 text-right">{angka(k, total[k])}</td>)}
                    </tr>
                  </tfoot>
                </table>
              </div>
            </section>

            <section aria-labelledby="laris-judul" className="min-w-0">
              <h2 id="laris-judul" className="mb-3 text-lg font-semibold">Produk dengan omzet terbesar</h2>
              {data.produk.length === 0 ? <p className="text-sm text-slate-600">Belum ada data.</p> : (
                <ol className="divide-y divide-slate-200 rounded-xl border border-slate-200 px-4">
                  {data.produk.map((p) => (
                    <li key={p.nama} className="py-3 text-sm">
                      <div className="flex justify-between gap-4">
                        <span className="min-w-0 break-words font-medium">{p.nama}</span>
                        <span className="shrink-0 font-semibold tabular-nums">{formatRupiah(p.omzet)}</span>
                      </div>
                      <div className="mt-2 flex items-center gap-3">
                        <span aria-hidden="true" className="h-2 flex-1"><span className="block h-full min-w-1 rounded-r bg-amber-700" style={{ width: `${(p.omzet / data.produk[0].omzet) * 100}%` }} /></span>
                        <span className="shrink-0 text-xs tabular-nums text-slate-600">{p.pcs.toLocaleString('id-ID')} pcs</span>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </section>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
