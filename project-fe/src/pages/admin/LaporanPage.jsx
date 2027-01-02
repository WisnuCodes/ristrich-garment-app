import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import AdminLayout from '../../components/templates/AdminLayout';
import AdminButton from '../../components/atoms/AdminButton';
import RupiahBergerak from '../../components/atoms/RupiahBergerak';
import Pemberitahuan from '../../components/molecules/Pemberitahuan';
import GrafikOmzet from '../../components/molecules/GrafikOmzet';
import Busana from '../../components/molecules/Busana';
import { IkonUnduh, jenisProduk } from '../../components/atoms/ikon';
import { formatRupiah } from '../../constants/orderOptions';
import { pesananService, simpanBerkas } from '../../services/pesananService';
import { formatNumber, namaBulan } from '../../utils/formatters';

const KOLOM = [['pesanan', 'Pesanan'], ['pcs', 'Pcs'], ['omzet', 'Omzet'], ['uang_masuk', 'Uang masuk']];
const angka = (kolom, n) => (kolom === 'omzet' || kolom === 'uang_masuk' ? formatRupiah(n) : formatNumber(n));
const TAUT = 'font-semibold text-slate-950 underline decoration-slate-400 underline-offset-4 hover:decoration-slate-950';

export default function LaporanPage() {
  const [params, setParams] = useSearchParams();
  const tahun = params.get('tahun') || undefined;
  const [data, setData] = useState(null);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState(null);
  const [pilih, setPilih] = useState(null);

  const muat = useCallback(async (sinyal) => {
    setMemuat(true);
    setError(null);
    try {
      const res = await pesananService.getLaporan(tahun);
      if (sinyal?.batal) return;
      setPilih(null);
      setData(res.data);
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

  const kosong = !total.omzet && !total.uang_masuk;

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
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight">Laporan penjualan</h1>
          <p className="mt-1 text-base text-slate-700">Dihitung dari harga final. Pesanan yang batal, belum punya harga, atau belum dikonfirmasi dan belum dibayar tidak ikut.</p>
        </div>
        {data && (
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              Tahun
              <select value={data.tahun} onChange={(e) => setParams({ tahun: e.target.value })}
                className="pilih-turun min-h-11 rounded-lg border border-slate-500 bg-white pl-3 text-sm font-semibold tabular-nums">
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
      {!data ? memuat && <div role="status" className="laporan-tunggu"><span className="sr-only">Memuat laporan...</span><i /><i /></div> : (
        <div aria-busy={memuat} className={`laporan transition-opacity ${memuat ? 'opacity-60' : ''}`}>
          <dl className="laporan-angka">
            {[
              ['Omzet', total.omzet, `Pesanan masuk tahun ${data.tahun}`],
              ['Uang masuk', total.uang_masuk, `DP dan pelunasan tahun ${data.tahun}`],
              ['Sisa tagihan', data.sisa_tagihan, 'Semua pesanan yang belum lunas'],
              ['Rata-rata per pesanan', total.pesanan ? Math.round(total.omzet / total.pesanan) : 0, `Dari ${formatNumber(total.pesanan)} pesanan`],
            ].map(([label, nilai, ket]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd className="laporan-nilai"><RupiahBergerak nilai={nilai} awal={0} /></dd>
                <dd className="text-[13px] text-slate-600">{ket}</dd>
              </div>
            ))}
          </dl>

          <section aria-labelledby="omzet-judul">
            <h2 id="omzet-judul" className="text-lg font-semibold">Penjualan per bulan</h2>
            <GrafikOmzet key={data.tahun} data={data.bulan} pilih={pilih} onPilih={setPilih}>
              {kosong && (
                <>
                  <p className="text-xl font-bold tracking-tight text-slate-950">Belum ada penjualan di tahun {data.tahun}</p>
                  <p className="mt-1 text-base text-slate-700">Angkanya muncul setelah harga final diisi di <Link to="/admin/pesanan" className={TAUT}>Daftar pesanan</Link>.</p>
                  {data.pilihan_tahun.includes(data.tahun - 1) && <p className="mt-4"><AdminButton compact onClick={() => setParams({ tahun: data.tahun - 1 })}>Lihat laporan {data.tahun - 1}</AdminButton></p>}
                </>
              )}
            </GrafikOmzet>
          </section>

          {!kosong && (
            <div className="laporan-bawah">
              <section aria-labelledby="rincian-judul" className="min-w-0">
                <h2 id="rincian-judul" className="mb-2 text-lg font-semibold">Rincian per bulan</h2>
                <table className="laporan-tabel">
                  <thead>
                    <tr>
                      <th scope="col">Bulan</th>
                      {KOLOM.map(([k, label]) => <th key={k} scope="col" data-kolom={k}>{label}{k === 'omzet' && <small>Uang masuk</small>}</th>)}
                    </tr>
                  </thead>
                  <tbody onPointerLeave={(e) => e.pointerType === 'mouse' && setPilih(null)}>
                    {data.bulan.map((b, i) => (
                      <tr key={b.bulan} data-pilih={i === pilih || undefined} onPointerEnter={(e) => e.pointerType === 'mouse' && setPilih(i)}>
                        <th scope="row">{namaBulan(b.bulan)}<small>{formatNumber(b.pesanan)} pesanan, {formatNumber(b.pcs)} pcs</small></th>
                        {KOLOM.map(([k]) => <td key={k} data-kolom={k} className={b[k] ? '' : 'text-slate-500'}>{angka(k, b[k])}{k === 'omzet' && <small>{formatRupiah(b.uang_masuk)}</small>}</td>)}
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th scope="row">Total<small>{formatNumber(total.pesanan)} pesanan, {formatNumber(total.pcs)} pcs</small></th>
                      {KOLOM.map(([k]) => <td key={k} data-kolom={k}>{angka(k, total[k])}{k === 'omzet' && <small>{formatRupiah(total.uang_masuk)}</small>}</td>)}
                    </tr>
                  </tfoot>
                </table>
              </section>

              <section aria-labelledby="laris-judul" className="min-w-0">
                <h2 id="laris-judul" className="mb-2 text-lg font-semibold">Produk dengan omzet terbesar</h2>
                {data.produk.length === 0 ? <p className="text-base text-slate-700">Tidak ada pesanan yang masuk di tahun {data.tahun}.</p> : (
                  <ol key={data.tahun} className="laporan-produk">
                    {data.produk.map((p, i) => (
                      <li key={p.nama} style={{ '--i': i }}>
                        <span className="laporan-baju"><Busana jenis={jenisProduk(p.nama) || 'kaos'} warna="Navy (#1E3A5F)" logo={false} viewBox="30 24 340 372" /></span>
                        <div className="min-w-0">
                          <p className="flex flex-wrap justify-between gap-x-4">
                            <span className="min-w-0 font-semibold [overflow-wrap:anywhere]">{p.nama}</span>
                            <span className="font-semibold">{formatRupiah(p.omzet)}</span>
                          </p>
                          <span aria-hidden="true" className="laporan-pita" style={{ width: `${(p.omzet / data.produk[0].omzet) * 100}%` }} />
                          <p className="mt-1 text-[13px] text-slate-600">{formatNumber(p.pcs)} pcs, {Math.round((p.omzet / total.omzet) * 100)}% dari omzet</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </div>
          )}
        </div>
      )}
    </AdminLayout>
  );
}
