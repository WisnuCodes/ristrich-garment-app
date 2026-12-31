import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { IkonPeringatan, IkonProduk, IkonUbah } from '../../components/atoms/ikon';
import AdminLayout from '../../components/templates/AdminLayout';
import AdminButton from '../../components/atoms/AdminButton';
import { SIZE_CHART } from '../../constants/orderOptions';
import { useProduk } from '../../hooks/useProduk';
import { stockLabel, useStokBahan } from '../../hooks/useStokBahan';
import api from '../../services/api';

const sizes = SIZE_CHART.map(row => row.size);

function StockRow({ item, refresh }) {
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  function edit() {
    const values = Object.fromEntries(sizes.map(size => [size, item.ukuran?.[size] ?? '']));
    setDraft({ values, batas: item.batas_menipis, version: item.versi });
    setMessage('');
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await api.patch('/admin/stok-bahan/' + item.id, { ukuran: draft.values, batas_menipis: draft.batas, versi: draft.version });
      setDraft(null);
      setMessage('Tersimpan');
    } catch (error) {
      if (error.response?.status === 409) {
        setDraft(null);
        setMessage('Stok berubah. Periksa angka terbaru lalu edit kembali.');
      } else {
        setMessage('Stok gagal disimpan. Periksa jumlah dan coba lagi.');
      }
    } finally {
      await refresh();
      setSaving(false);
    }
  }

  const total = draft
    ? Object.values(draft.values).reduce((sum, value) => sum + Number(value), 0)
    : item.tersedia;

  return (
    <li className="p-4 text-sm">
      <form onSubmit={save} className="grid grid-cols-[1fr_auto] items-center gap-4 xl:grid-cols-[minmax(10rem,1fr)_2.6fr_6rem]">
        <div className="col-start-1 row-start-1">
          <div>
            <h3 className="font-semibold">{item.nama}</h3>
            <p className="text-xs mt-1 text-slate-600">{item.ukuran ? 'Total' : 'Stok awal'} · {stockLabel(item.tersedia)}</p>
            {item.menipis && (
              <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-amber-900">
                <IkonPeringatan sx={{ fontSize: 16 }} aria-hidden="true" />
                {item.tersedia === 0 ? 'Perlu diisi ulang' : `Menipis, batas ${item.batas_menipis.toLocaleString('id-ID')} pcs`}
              </p>
            )}
            {message && <p role="status" className="text-xs mt-1 text-slate-700">{message}</p>}
          </div>

        </div>
        <div className="col-span-full xl:col-span-1 xl:col-start-2 xl:row-start-1 grid grid-cols-3 sm:grid-cols-6 gap-2">
          {sizes.map(size => {
            const value = item.ukuran?.[size];
            return (
              <label key={size} className="text-center min-w-0">
                <span className="block mb-1 text-xs font-semibold text-slate-600">{size}</span>
                {draft ? (
                  <input type="number" min="0" max="10000000" step="1" required disabled={saving}
                    aria-label={`Stok ${item.nama} ukuran ${size}`} value={draft.values[size]}
                    onChange={e => setDraft({ ...draft, values: { ...draft.values, [size]: e.target.value } })}
                    className="w-full min-w-0 h-11 text-center rounded-lg border border-slate-500 font-mono [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
                ) : (
                  <span className={`block py-2 rounded-md font-mono break-all ${value === 0 ? 'text-rose-800 bg-rose-50' : 'bg-slate-50'}`}>
                    {value?.toLocaleString('id-ID') ?? '–'}
                  </span>
                )}
              </label>
            );
          })}
        </div>
        <div className="row-start-1 justify-self-end xl:row-auto xl:col-start-3">{!draft && <AdminButton compact onClick={edit}><IkonUbah /> Edit<span className="sr-only"> stok {item.nama}</span></AdminButton>}</div>
        {draft && (
          <div className="col-span-full flex flex-wrap items-center justify-end gap-2">
            <label className="flex w-full items-center gap-2 sm:w-auto">
              Ingatkan saat total sisa
              <input type="number" min="0" max="10000000" step="1" required disabled={saving} aria-label={`Batas peringatan stok ${item.nama} dalam pcs`}
                value={draft.batas} onChange={e => setDraft({ ...draft, batas: e.target.value })}
                className="h-11 w-20 rounded-lg border border-slate-500 text-center font-mono" />
              pcs
            </label>
            <strong className="w-full sm:w-auto sm:mr-auto sm:pl-4">Total baru {total.toLocaleString('id-ID')} pcs</strong>
            <AdminButton disabled={saving} onClick={() => { setDraft(null); setMessage(''); }}>Batal</AdminButton>
            <AdminButton type="submit" variant="primary" loading={saving}>Simpan</AdminButton>
          </div>
        )}
      </form>
    </li>
  );
}

export default function StokPage() {
  const { items, failed, refresh } = useStokBahan();
  const { items: produk } = useProduk();
  const [search, setSearch] = useState('');
  const [params, setParams] = useSearchParams();
  const hanyaMenipis = params.get('menipis') === '1';
  const jumlahMenipis = items?.filter(item => item.menipis).length || 0;
  const filtered = items?.filter(item => (!hanyaMenipis || item.menipis) && item.nama.toLowerCase().includes(search.trim().toLowerCase()));

  const punyaProduk = (produk || []).map((p) => [p.nama_layanan, new Set(p.bahan?.map((b) => b.nama))]);
  const kelompok = [...punyaProduk, ['Bahan di luar daftar produk', null]].map(([nama, bahan]) => [
    nama,
    filtered?.filter((item) => bahan ? bahan.has(item.nama) : !punyaProduk.some(([, b]) => b.has(item.nama))),
  ]);

  return (
    <AdminLayout activeTab="stok" title="Persediaan">
      <header className="mb-6 flex flex-wrap justify-between items-end gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold tracking-tight">Stok bahan</h1>
          <p className="text-sm text-slate-600 mt-1">Isi jumlah pakaian yang tersedia untuk setiap ukuran. Stok berkurang saat admin menerima pesanan dan kembali saat pesanan dibatalkan.</p>
          <p className="text-sm text-slate-600 mt-1">Isi semua ukuran, termasuk 0 untuk ukuran yang habis. Jika stok belum dirinci, jumlah baru akan menggantikan stok awal.</p>
        </div>
        <input type="search" aria-label="Cari bahan" placeholder="Cari bahan" value={search} onChange={e => setSearch(e.target.value)}
          className="w-full sm:w-64 min-h-11 rounded-lg border border-slate-500 px-3 text-sm" />
      </header>
      {(jumlahMenipis > 0 || hanyaMenipis) && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm">
          <p className="flex items-center gap-2 font-semibold text-slate-900">
            <IkonPeringatan fontSize="small" className="text-amber-800" aria-hidden="true" />
            {jumlahMenipis ? `${jumlahMenipis} bahan menipis atau habis` : 'Semua stok di atas batas peringatan'}
          </p>
          <AdminButton compact onClick={() => setParams(hanyaMenipis ? {} : { menipis: '1' }, { replace: true })}>
            {hanyaMenipis ? 'Tampilkan semua bahan' : 'Lihat yang menipis'}
          </AdminButton>
        </div>
      )}
      {failed && <p role="alert">Gagal memperbarui stok. <AdminButton onClick={refresh}>Coba lagi</AdminButton></p>}
      {!items && !failed && <p>Memuat stok...</p>}
      {filtered?.length === 0 && (search || !hanyaMenipis) && <p>Bahan tidak ditemukan.</p>}
      {produk && kelompok.map(([name, rows]) => {
        return rows?.length ? (
          <section key={name} className="mb-5 border border-slate-200 rounded-xl overflow-hidden">
            <h2 className="flex items-center gap-2.5 bg-slate-50 px-4 py-3 font-semibold"><IkonProduk nama={name} />{name}</h2>
            <ul className="divide-y divide-slate-200">
              {rows.map(item => <StockRow key={item.id} item={item} refresh={refresh} />)}
            </ul>
          </section>
        ) : null;
      })}
    </AdminLayout>
  );
}
