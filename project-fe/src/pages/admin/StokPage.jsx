import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { IkonCari, IkonCek, IkonJam, IkonPeringatan, IkonProduk, IkonUbah } from '../../components/atoms/ikon';
import AdminLayout from '../../components/templates/AdminLayout';
import AdminButton from '../../components/atoms/AdminButton';
import RupiahBergerak from '../../components/atoms/RupiahBergerak';
import RakLipatan, { isiLipatan } from '../../components/molecules/RakLipatan';
import TabSaring from '../../components/molecules/TabSaring';
import RiwayatStok from '../../components/organisms/RiwayatStok';
import { SIZE_CHART } from '../../constants/orderOptions';
import { useKabarBaru } from '../../hooks/useKabarBaru';
import { useProduk } from '../../hooks/useProduk';
import { keteranganStok, stockLabel, useStokBahan } from '../../hooks/useStokBahan';
import api from '../../services/api';
import { formatNumber } from '../../utils/formatters';

const UKURAN = SIZE_CHART.map((baris) => baris.size);

function Keadaan({ item }) {
  if (!item.menipis) return item.tersedia != null && <p className="text-[13px] text-slate-600">Batas {formatNumber(item.batas_menipis)} pcs</p>;
  return (
    <p className="flex items-start gap-1 text-[13px] font-semibold text-amber-900">
      <IkonPeringatan sx={{ fontSize: 17 }} className="mt-px shrink-0" aria-hidden="true" />
      {keteranganStok(item)}
    </p>
  );
}

function BarisStok({ item, satuan, urut, refresh, onRiwayat }) {
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const form = useRef(null);
  const pernahEdit = useRef(false);
  const mengedit = draft !== null;

  useEffect(() => {
    if (mengedit) pernahEdit.current = true;
    else if (pernahEdit.current) form.current.querySelector('.stok-aksi button').focus({ preventScroll: true });
  }, [mengedit]);

  function edit() {
    const values = Object.fromEntries(UKURAN.map((u) => [u, item.ukuran?.[u] ?? '']));
    setDraft({ values, batas: item.batas_menipis, catatan: '', version: item.versi });
    setMessage('');
  }

  function batal() {
    if (saving) return;
    setDraft(null);
    setMessage('');
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    try {
      await api.patch('/admin/stok-bahan/' + item.id, { ukuran: draft.values, batas_menipis: draft.batas, versi: draft.version, catatan: draft.catatan.trim() || null });
      await refresh();
      setDraft(null);
      setMessage('Tersimpan');
    } catch (error) {
      await refresh();
      if (error.response?.status === 409) {
        setDraft(null);
        setMessage('Stok berubah. Periksa angka terbaru lalu edit kembali.');
      } else {
        setMessage('Stok gagal disimpan. Periksa jumlah dan coba lagi.');
      }
    } finally {
      setSaving(false);
    }
  }

  const total = draft ? Object.values(draft.values).reduce((n, v) => n + Number(v), 0) : item.tersedia;
  const selisih = draft && item.tersedia != null ? total - item.tersedia : 0;
  const tersimpan = message === 'Tersimpan';

  return (
    <li className="stok-baris" data-edit={mengedit || undefined} data-tersimpan={tersimpan || undefined} style={{ '--i': urut }}>
      <form ref={form} onSubmit={save} onKeyDown={(e) => e.key === 'Escape' && mengedit && batal()} className="stok-kolom">
        <div className="stok-nama">
          <h3 className="text-[15px] font-semibold [overflow-wrap:anywhere]">{item.nama}</h3>
          <Keadaan item={item} />
          <p role="status" className={`text-[13px] font-medium ${tersimpan ? 'text-emerald-800' : 'text-rose-800'}`}>
            {tersimpan && <IkonCek sx={{ fontSize: 16 }} className="mr-1" aria-hidden="true" />}{message}
          </p>
        </div>

        {item.ukuran || draft ? (
          <div className="stok-ukuran">
            {UKURAN.map((u, i) => {
              const nilai = draft ? draft.values[u] : item.ukuran[u];
              return (
                <label key={u} className="stok-sel" data-nol={(!draft && nilai === 0) || undefined} data-kurang={(!draft && nilai > 0 && item.ukuran_kurang.includes(u)) || undefined}>
                  <RakLipatan nilai={Number(nilai)} satuan={satuan} berubah={draft && Number(nilai) !== item.ukuran?.[u]} />
                  <span className="stok-label">{u}</span>
                  {draft ? (
                    <input type="number" inputMode="numeric" min="0" max="10000000" step="1" required disabled={saving} autoFocus={i === 0}
                      aria-label={`Stok ${item.nama} ukuran ${u}`} value={nilai}
                      onChange={(e) => setDraft({ ...draft, values: { ...draft.values, [u]: e.target.value } })} />
                  ) : <span className="stok-angka">{formatNumber(nilai)}</span>}
                </label>
              );
            })}
          </div>
        ) : <p className="stok-ukuran-kosong">{item.tersedia == null ? 'Jumlah per ukuran belum diisi.' : 'Stok awal, belum dirinci per ukuran.'}</p>}

        <p className="stok-total">
          {total == null ? <span className="text-sm text-slate-600">{stockLabel(null)}</span> : <><strong><RupiahBergerak nilai={total} format={formatNumber} /></strong> pcs</>}
          {selisih !== 0 && <span className="block text-[13px] font-semibold text-amber-800">{selisih > 0 ? '+' : '−'}{formatNumber(Math.abs(selisih))} pcs</span>}
        </p>

        <div className="stok-aksi">
          {!draft && <AdminButton compact onClick={edit}><IkonUbah /> Edit<span className="sr-only"> stok {item.nama}</span></AdminButton>}
          <AdminButton compact variant="subtle" onClick={onRiwayat}><IkonJam /> Riwayat<span className="sr-only"> stok {item.nama}</span></AdminButton>
        </div>

        {draft && (
          <div className="stok-laci">
            <div>
              <label className="flex flex-wrap items-center gap-2 text-sm">
                Ingatkan saat total sisa
                <input type="number" inputMode="numeric" min="0" max="10000000" step="1" required disabled={saving} aria-label={`Batas peringatan stok ${item.nama} dalam pcs`}
                  value={draft.batas} onChange={(e) => setDraft({ ...draft, batas: e.target.value })} className="stok-batas" />
                pcs
              </label>
              <label className="flex min-w-0 flex-1 basis-72 items-center gap-2 text-sm">
                Catatan
                <input type="text" maxLength={200} disabled={saving} placeholder="Contoh: belanja 20 rol" value={draft.catatan} onChange={(e) => setDraft({ ...draft, catatan: e.target.value })}
                  className="min-h-11 w-full min-w-0 rounded-lg border border-slate-500 bg-white px-3 text-[15px] text-slate-900 placeholder:text-slate-600" />
              </label>
              <p className="min-w-0 flex-1 basis-56 text-[13px] text-slate-600">
                Isi 0 untuk ukuran yang habis.{!item.ukuran && item.tersedia != null && ` Jumlah baru menggantikan stok awal ${formatNumber(item.tersedia)} pcs.`}
              </p>
              <div className="flex gap-2">
                <AdminButton disabled={saving} onClick={batal}>Batal</AdminButton>
                <AdminButton type="submit" variant="primary" loading={saving}>Simpan</AdminButton>
              </div>
            </div>
          </div>
        )}
      </form>
    </li>
  );
}

export default function StokPage() {
  const { items, failed, refresh } = useStokBahan();
  const { items: produk, failed: produkGagal } = useProduk();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get('cari') || '');
  useKabarBaru(refresh);
  const riwayat = items?.find((item) => item.id === Number(params.get('riwayat')));
  const bukaRiwayat = (id) => setParams((lama) => {
    const baru = new URLSearchParams(lama);
    if (id) baru.set('riwayat', id);
    else baru.delete('riwayat');
    return baru;
  }, { replace: !id });
  const hanyaPerlu = params.get('menipis') === '1';
  const jumlahPerlu = items?.filter((item) => item.menipis).length;
  const cari = search.trim().toLowerCase();
  const tampil = items?.filter((item) => (!hanyaPerlu || item.menipis) && item.nama.toLowerCase().includes(cari));
  const satuan = isiLipatan(items || []);

  const punyaProduk = (produk || []).map((p) => [p.nama_layanan, new Set(p.bahan?.map((b) => b.nama))]);
  const kelompok = (tampil && (produk || produkGagal) ? [...punyaProduk, [produk ? 'Bahan di luar daftar produk' : 'Semua bahan', null]] : [])
    .map(([nama, bahan]) => [nama, tampil.filter((item) => (bahan ? bahan.has(item.nama) : !punyaProduk.some(([, b]) => b.has(item.nama))))])
    .filter(([, baris]) => baris.length);
  const memuat = (!items && !failed) || (items && !produk && !produkGagal);
  let urut = 0;

  return (
    <AdminLayout activeTab="stok" title="Persediaan">
      <header className="mb-4 max-w-3xl">
        <h1 className="text-2xl font-bold tracking-tight">Stok bahan</h1>
        <p className="mt-1 min-h-6 text-base text-slate-700">
          {items?.length > 0 && `${formatNumber(items.reduce((n, item) => n + (item.tersedia || 0), 0))} pcs siap dipesan dari ${items.length} bahan. ${jumlahPerlu ? `${jumlahPerlu} bahan perlu diisi.` : 'Semua ukuran masih cukup.'}`}
        </p>
        <p className="mt-1 text-sm text-slate-600">Stok berkurang saat admin menerima pesanan dan kembali saat pesanan dibatalkan.</p>
      </header>

      <TabSaring label="Saring stok" aktif={hanyaPerlu ? 'perlu' : 'semua'} onPilih={(nilai) => setParams(nilai === 'perlu' ? { menipis: '1' } : {}, { replace: true })}
        tab={[{ nilai: 'semua', nama: 'Semua bahan', jumlah: items?.length }, { nilai: 'perlu', nama: 'Perlu diisi', jumlah: jumlahPerlu, perlu: true }]} />

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 py-4">
        <div className="relative w-full sm:w-80">
          <IkonCari className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
          <input type="search" aria-label="Cari bahan" placeholder="Cari nama bahan" value={search} onChange={(e) => setSearch(e.target.value)}
            className="min-h-11 w-full rounded-lg border border-slate-500 bg-white pl-11 pr-3 text-sm text-slate-900 placeholder:text-slate-600" />
        </div>
        {items?.some((item) => item.ukuran) && (
          <p className="flex items-center gap-2.5 text-sm text-slate-600 sm:ml-auto">
            <span aria-hidden="true" className="stok-rak stok-contoh"><i data-ada /></span>
            Satu lipatan sampai {formatNumber(satuan)} pcs
          </p>
        )}
      </div>

      {failed && <p role="alert" className="mb-4 flex flex-wrap items-center gap-3 text-sm text-rose-800">{items ? 'Stok gagal diperbarui.' : 'Stok gagal dimuat.'} Periksa koneksi, lalu coba lagi. <AdminButton compact onClick={refresh}>Coba lagi</AdminButton></p>}
      {memuat && <div role="status" className="pesanan-tunggu"><span className="sr-only">Memuat stok...</span>{[0, 1, 2, 3].map((n) => <i key={n} style={{ '--i': n }} />)}</div>}
      {!memuat && tampil?.length === 0 && (
        <div className="px-4 py-14 text-center">
          <p className="font-semibold text-slate-950">{cari ? 'Bahan tidak ditemukan' : hanyaPerlu ? 'Tidak ada bahan yang perlu diisi' : 'Belum ada bahan'}</p>
          <p className="mt-1 text-sm text-slate-600">{cari ? 'Periksa ejaan atau cari nama bahan lain.' : hanyaPerlu ? 'Semua bahan dan ukurannya masih di atas batas peringatan.' : 'Tambahkan bahan lewat produk di halaman Konten situs.'}</p>
        </div>
      )}

      {kelompok.length > 0 && (
        <div className="stok">
          <div aria-hidden="true" className="stok-kepala stok-kolom">
            <span className="stok-nama">Bahan</span>
            <span className="stok-ukuran">{UKURAN.map((u) => <span key={u}>{u}</span>)}</span>
            <span className="stok-total">Total</span>
            <span className="stok-aksi" />
          </div>
          {kelompok.map(([nama, baris]) => (
            <section key={nama} aria-label={nama}>
              <h2 className="stok-produk"><IkonProduk nama={nama} />{nama}</h2>
              <ul>{baris.map((item) => <BarisStok key={item.id} item={item} satuan={satuan} urut={Math.min(urut++, 10)} refresh={refresh} onRiwayat={() => bukaRiwayat(item.id)} />)}</ul>
            </section>
          ))}
        </div>
      )}
      <RiwayatStok item={riwayat} onClose={() => bukaRiwayat(null)} />
    </AdminLayout>
  );
}
