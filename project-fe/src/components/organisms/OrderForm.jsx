import React, { useState, useRef, useMemo, useEffect } from 'react';
import StockDirectory from '../molecules/StockDirectory';
import { useStokBahan } from '../../hooks/useStokBahan';
import Button from '../atoms/Button';
import SizeCounter from '../molecules/SizeCounter';
import ColorPicker from '../molecules/ColorPicker';
import {
  KATEGORI_OPTIONS,
  KATEGORI_HARGA,
  BORDIR_POSISI,
  HARGA_EMBLEM,
  SABLON_JENIS,
  SABLON_POSISI,
  TAMBAHAN,
  hitungEstimasi,
  formatRupiah,
} from '../../constants/orderOptions';
import { usePesananStore } from '../../stores/pesananStore';
import { useAuthStore } from '../../stores/authStore';
import { ALAMAT_WORKSHOP } from '../../constants/kontak';
import { usePesanan } from '../../hooks/usePesanan';
import { catalogService } from '../../services/trackingService';

// Harus sama dengan aturan mimes file_desain di StorePesananRequest.
const EKSTENSI_DESAIN = ['jpg', 'jpeg', 'png', 'pdf', 'zip'];
const MAKS_DESAIN_MB = 10;

const LABEL_SALAH = {
  kategori: 'Jenis pakaian',
  bahan: 'Bahan kain',
  warna: 'Warna utama',
  ukuran: 'Jumlah per ukuran',
  file: 'Berkas desain',
  kirim: 'Pengiriman',
};

const SECTION_OF = {
  kategori: 'bagian-pakaian',
  bahan: 'bagian-pakaian',
  warna: 'bagian-warna',
  ukuran: 'bagian-ukuran',
  file: 'bagian-desain',
  kirim: 'bagian-kirim',
};

function formatWarna(c) {
  return c ? `${c.name} (${c.hex})` : '';
}

function toggleIn(list, id) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

function formatUkuranFile(bytes) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
}

const tileBase =
  'cursor-pointer rounded-md bg-white px-3.5 py-3 text-left transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-slate-900';
const tileOn = 'ring-2 ring-slate-900';
const tileOff = 'ring-1 ring-slate-200 hover:ring-slate-400';

function OptionTile({ type = 'checkbox', name, checked, onChange, label, hint }) {
  return (
    <label className={`${tileBase} flex items-center gap-3 min-h-[48px] ${checked ? tileOn : tileOff}`}>
      <input type={type} name={name} checked={checked} onChange={onChange} className="w-4 h-4 accent-slate-900 shrink-0" />
      <span className="flex-1 text-sm font-medium text-slate-900">{label}</span>
      {hint && <span className="text-xs text-slate-600 tabular-nums shrink-0">{hint}</span>}
    </label>
  );
}

function Section({ id, title, desc, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-judul`} className="scroll-mt-24">
      <h2 id={`${id}-judul`} className="text-xl font-bold text-slate-900 tracking-tight">
        {title}
      </h2>
      {desc && <p className="mt-1 text-sm text-slate-600 max-w-prose">{desc}</p>}
      <div className="mt-6 space-y-8">{children}</div>
    </section>
  );
}

const inputClass =
  'block w-full rounded-md border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent';

function FieldError({ children }) {
  if (!children) return null;
  return <p className="mt-2 text-sm font-medium text-rose-700">{children}</p>;
}

export function OrderForm({ onSuccess, initialKategori = '' }) {
  const fileInputRef = useRef(null);
  const { draftSizes, totalPcs, resetDraft } = usePesananStore();
  const { submitOrder, loading, error, fieldErrors } = usePesanan();

  const kategoriAwal = KATEGORI_HARGA[initialKategori] ? initialKategori : '';
  const [kategori, setKategori] = useState(kategoriAwal);
  const [jenisBahan, setJenisBahan] = useState(
    kategoriAwal ? Object.keys(KATEGORI_HARGA[kategoriAwal].bahan)[0] : ''
  );
  const [bahanLain, setBahanLain] = useState(false);
  const [warnaUtama, setWarnaUtama] = useState(null);
  const [warnaKombinasi, setWarnaKombinasi] = useState(null);
  const [bordir, setBordir] = useState([]);
  const [jumlahEmblem, setJumlahEmblem] = useState(0);
  const [sablonJenis, setSablonJenis] = useState('tidak');
  const [sablonPosisi, setSablonPosisi] = useState([]);
  const [tambahan, setTambahan] = useState([]);
  const [catatan, setCatatan] = useState('');
  const [fileDesain, setFileDesain] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState({});
  const user = useAuthStore((s) => s.user);
  const [metode, setMetode] = useState('');
  const [penerima, setPenerima] = useState({ nama: user?.name || '', telepon: user?.phone_number || '', alamat: '' });
  const alamatLengkap = penerima.nama.trim() && /^\+?[0-9][0-9 -]{7,18}$/.test(penerima.telepon.trim()) && penerima.alamat.trim().length >= 15;
  const ubahPenerima = (key) => (e) => {
    setPenerima((prev) => ({ ...prev, [key]: e.target.value }));
    clearError('kirim');
  };

  useEffect(() => () => filePreview && URL.revokeObjectURL(filePreview), [filePreview]);

  const [layanan, setLayanan] = useState([]);
  useEffect(() => {
    catalogService.getLayanan().then((res) => setLayanan(res.data || [])).catch(() => {});
  }, []);
  const layananDipilih = layanan.find((l) => l.nama_layanan === kategori);
  const minimalOrder = layananDipilih?.minimal_order || 1;

  const { items: stock, failed: stockFailed, refresh: refreshStock } = useStokBahan();
  const findStock = name => stock?.find(item => item.nama.toLowerCase() === name.trim().toLowerCase());
  const selectedStock = findStock(jenisBahan);
  const remaining = selectedStock?.tersedia;
  const insufficient = remaining === 0 || (selectedStock?.ukuran
    ? Object.entries(draftSizes).some(([size, qty]) => qty > selectedStock.ukuran[size])
    : remaining != null && totalPcs > remaining);
  const stockMessage = stockFailed ? 'Stok gagal dimuat' : !stock ? 'Memuat stok...' : null;

  const daftarBahan = kategori ? Object.entries(KATEGORI_HARGA[kategori].bahan) : [];
  const tambahanTersedia = TAMBAHAN.filter((t) => t.kategori.includes(kategori));
  const warnaKain = warnaKombinasi
    ? `${formatWarna(warnaUtama)} kombinasi ${formatWarna(warnaKombinasi)}`
    : formatWarna(warnaUtama);

  const estimasi = useMemo(
    () => hitungEstimasi({ kategori, jenisBahan, bordir, jumlahEmblem, sablonJenis, sablonPosisi, tambahan, totalPcs }),
    [kategori, jenisBahan, bordir, jumlahEmblem, sablonJenis, sablonPosisi, tambahan, totalPcs]
  );

  const ukuranTerisi = Object.entries(draftSizes).filter(([, n]) => n > 0);

  const kekurangan = [
    !kategori && 'kategori',
    !jenisBahan.trim() && 'bahan',
    !warnaUtama && 'warna',
    totalPcs < minimalOrder && 'ukuran',
    !fileDesain && 'file',
    (!metode || (metode === 'kirim' && !alamatLengkap)) && 'kirim',
  ].filter(Boolean);

  const clearError = (key) => setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

  const handleKategoriChange = (val) => {
    setKategori(val);
    setBahanLain(false);
    const fabrics = Object.keys(KATEGORI_HARGA[val].bahan);
    setJenisBahan(fabrics.find(name => findStock(name)?.tersedia !== 0) || '');
    setTambahan((prev) => prev.filter((id) => TAMBAHAN.find((t) => t.id === id)?.kategori.includes(val)));
    clearError('kategori');
    clearError('bahan');
  };

  const handleFileChange = (file) => {
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (!ext || !EKSTENSI_DESAIN.includes(ext)) {
      setErrors((prev) => ({ ...prev, file: `Format .${ext || '?'} belum bisa diterima. Kirim dalam JPG, PNG, PDF, atau ZIP.` }));
      return;
    }
    if (file.size > MAKS_DESAIN_MB * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, file: `Berkas ${formatUkuranFile(file.size)}, batasnya ${MAKS_DESAIN_MB} MB. Kompres dulu atau kirim versi JPG.` }));
      return;
    }
    setFileDesain(file);
    setFilePreview(file.type.startsWith('image/') ? URL.createObjectURL(file) : null);
    clearError('file');
  };

  const hapusFile = () => {
    setFileDesain(null);
    setFilePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (insufficient) return;
    if (kekurangan.length > 0) {
      const next = {
        kategori: !kategori && 'Pilih salah satu jenis pakaian.',
        bahan: kategori && !jenisBahan.trim() && 'Tulis nama bahan yang Anda mau.',
        warna: !warnaUtama && 'Pilih warna utama kain.',
        ukuran: totalPcs < minimalOrder && (minimalOrder > 1
          ? `Minimal order ${minimalOrder} pcs per desain. Tambah ${minimalOrder - totalPcs} pcs lagi.`
          : 'Isi jumlah minimal pada satu ukuran.'),
        file: !fileDesain && 'Unggah desain atau sketsa, foto dari HP juga boleh.',
        kirim: !metode
          ? 'Pilih ambil di workshop atau dikirim.'
          : metode === 'kirim' && !alamatLengkap && 'Isi nama, nomor telepon yang benar, dan alamat lengkap penerima.',
      };
      setErrors(next);
      document.getElementById(SECTION_OF[kekurangan[0]])?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const formData = new FormData();
    formData.append('kategori_pakaian', kategori);
    formData.append('jenis_bahan', jenisBahan.trim());
    formData.append('warna_kain', warnaKain);
    formData.append('rincian_ukuran', JSON.stringify(draftSizes));
    formData.append('file_desain', fileDesain);
    formData.append('metode_pengiriman', metode);
    if (metode === 'kirim') {
      formData.append('nama_penerima', penerima.nama.trim());
      formData.append('telepon_penerima', penerima.telepon.trim());
      formData.append('alamat_pengiriman', penerima.alamat.trim());
    }
    formData.append(
      'detail_produksi',
      JSON.stringify({
        warna_utama: warnaUtama,
        warna_kombinasi: warnaKombinasi,
        bordir: BORDIR_POSISI.filter((p) => bordir.includes(p.id)).map((p) => p.label),
        jumlah_emblem: jumlahEmblem,
        sablon: sablonJenis === 'tidak' ? null : {
          jenis: SABLON_JENIS.find((x) => x.id === sablonJenis)?.label,
          posisi: SABLON_POSISI.filter((p) => sablonPosisi.includes(p.id)).map((p) => p.label),
        },
        tambahan: tambahanTersedia.filter((t) => tambahan.includes(t.id)).map((t) => t.label),
      })
    );
    if (estimasi) {
      formData.append('estimasi_harga_satuan', String(estimasi.hargaSatuan));
      formData.append('estimasi_total', String(estimasi.total));
    }
    if (catatan.trim()) formData.append('catatan_pesanan', catatan.trim());

    try {
      const createdOrder = await submitOrder(formData);
      resetDraft();
      onSuccess?.(createdOrder);
    } catch {
      refreshStock();
      document.getElementById('ringkasan')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_22rem] gap-x-12 gap-y-14 items-start"
    >
      <div className="space-y-16 min-w-0">
        <Section
          id="bagian-pakaian"
          title="Pakaian dan bahan"
          desc="Harga di kotak adalah harga dasar per pcs sebelum bahan, bordir, dan potongan kuantitas."
        >
          <fieldset>
            <legend className="text-sm font-semibold text-slate-900 mb-3">
              Jenis pakaian <span className="text-rose-600" aria-hidden="true">*</span>
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
              {KATEGORI_OPTIONS.map((k) => {
                const on = kategori === k;
                return (
                  <label key={k} className={`${tileBase} block ${on ? tileOn : tileOff}`}>
                    <input
                      type="radio"
                      name="kategori"
                      value={k}
                      checked={on}
                      onChange={() => handleKategoriChange(k)}
                      className="sr-only"
                    />
                    <span className="block text-sm font-semibold text-slate-900 leading-snug">{k}</span>
                    <span className="mt-1 block text-xs text-slate-600 tabular-nums">
                      mulai {formatRupiah(KATEGORI_HARGA[k].basePrice)}
                    </span>
                  </label>
                );
              })}
            </div>
            <FieldError>{errors.kategori || fieldErrors.kategori_pakaian?.[0]}</FieldError>
          </fieldset>

          <fieldset>
            <legend className="sr-only">Bahan kain</legend>
            <div className="flex flex-wrap items-center justify-between gap-x-3 mb-2">
              <span className="text-sm font-semibold">Bahan kain <span aria-hidden="true" className="text-rose-700">*</span></span>
              <StockDirectory items={stock} failed={stockFailed} refresh={refreshStock} />
            </div>
            {!kategori ? (
              <p className="text-sm text-slate-600">Daftar bahan muncul setelah jenis pakaian dipilih.</p>
            ) : (
              <>
                <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
                  <div className="hidden sm:grid grid-cols-[1fr_9rem] px-4 py-3 bg-slate-100 text-xs font-semibold text-slate-600">
                    <span>Jenis bahan</span><span className="text-right">Tambahan per pcs</span>
                  </div>
                  {[...daftarBahan, [null, null]].map(([nama, selisih]) => {
                    const selected = nama ? !bahanLain && jenisBahan === nama : bahanLain;
                    const empty = nama && findStock(nama)?.tersedia === 0;
                    return (
                      <label key={nama || 'lain'} className={`grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_9rem] items-center gap-y-2 border-t border-slate-200 px-3 sm:px-4 py-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-inset has-[:focus-visible]:ring-slate-800 ${selected ? 'bg-amber-50' : 'hover:bg-slate-50'} ${empty ? 'cursor-not-allowed' : 'cursor-pointer'}`}>
                        <span className="flex items-center gap-3 text-sm font-medium pr-2">
                          <input type="radio" name="bahan" disabled={Boolean(empty)} checked={selected}
                            onChange={() => {
                              setBahanLain(!nama);
                              setJenisBahan(nama || '');
                              clearError('bahan');
                            }} className="shrink-0 w-4 h-4 accent-slate-900" />
                          {nama || 'Bahan lain'}
                        </span>

                        <span className="text-right text-xs tabular-nums text-slate-700">
                          {empty ? 'Habis' : !nama ? 'Sesuai bahan' : selisih ? '+' + formatRupiah(selisih) : 'Harga dasar'}
                        </span>
                      </label>
                    );
                  })}
                </div>
                {bahanLain && (
                  <div className="mt-3 max-w-md">
                    <label htmlFor="bahan-lain" className="block text-sm text-slate-700 mb-1.5">
                      Nama bahan
                    </label>
                    <input
                      id="bahan-lain"
                      type="text"
                      value={jenisBahan}
                      maxLength={100}
                      autoFocus
                      onChange={(e) => {
                        setJenisBahan(e.target.value);
                        clearError('bahan');
                      }}
                      placeholder="Misal Japan Drill atau bahan dari Anda sendiri"
                      className="w-full h-11 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent"
                    />
                  </div>
                )}
              </>
            )}

            <FieldError>{errors.bahan || fieldErrors.jenis_bahan?.[0]}</FieldError>
          </fieldset>

          <div id="bagian-warna" className="scroll-mt-24 space-y-8">
            <ColorPicker
              label="Warna utama kain"
              required
              value={warnaUtama}
              onChange={(c) => {
                setWarnaUtama(c);
                clearError('warna');
              }}
              error={errors.warna || fieldErrors.warna_kain?.[0]}
            />
            <ColorPicker
              label="Warna kombinasi"
              optional
              value={warnaKombinasi}
              onChange={setWarnaKombinasi}
              onClear={() => setWarnaKombinasi(null)}
            />
            <p className="text-sm text-slate-600 max-w-prose">
              Warna di layar bisa sedikit berbeda dari kain asli. Admin mengirim foto contoh kain sebelum dipotong.
            </p>
          </div>
        </Section>

        <Section
          id="bagian-ukuran"
          title="Jumlah per ukuran"
          desc="Isi jumlah yang Anda perlukan. Kosongkan ukuran yang tidak dipesan."
        >
          <SizeCounter fabric={jenisBahan} stock={selectedStock} stockMessage={stockMessage} error={!totalPcs && (errors.ukuran || fieldErrors.rincian_ukuran?.[0])} />
        </Section>

        <Section
          id="bagian-logo"
          title="Bordir, sablon, dan tambahan"
          desc="Semua opsi di sini boleh dikosongkan. Biaya dihitung per pcs dan tidak kena potongan kuantitas."
        >
          <fieldset>
            <legend className="text-sm font-semibold text-slate-900 mb-3">Titik bordir logo</legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {BORDIR_POSISI.map((p) => (
                <OptionTile
                  key={p.id}
                  label={p.label}
                  hint={`+${formatRupiah(p.harga)}`}
                  checked={bordir.includes(p.id)}
                  onChange={() => setBordir((prev) => toggleIn(prev, p.id))}
                />
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="jumlah-emblem" className="block text-sm font-semibold text-slate-900">
              Emblem tempel per pcs
            </label>
            <p className="mt-1 mb-3 text-sm text-slate-600 max-w-prose">
              Emblem bordir terpisah yang dijahit ke pakaian, misalnya logo instansi atau bendera.{' '}
              <span className="tabular-nums">{formatRupiah(HARGA_EMBLEM)}</span> per emblem, maksimal 6.
            </p>
            <div className="inline-flex items-center">
              <button
                type="button"
                aria-label="Kurangi emblem"
                onClick={() => setJumlahEmblem((n) => Math.max(0, n - 1))}
                disabled={jumlahEmblem <= 0}
                className="w-11 h-11 rounded-l-md bg-slate-200/80 text-lg font-bold text-slate-800 hover:bg-slate-300 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-slate-900"
              >
                −
              </button>
              <input
                id="jumlah-emblem"
                type="number"
                inputMode="numeric"
                min="0"
                max="6"
                value={jumlahEmblem}
                onChange={(e) => setJumlahEmblem(Math.min(6, Math.max(0, parseInt(e.target.value, 10) || 0)))}
                className="w-14 h-11 text-center bg-white border-y border-slate-200 text-sm font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-inset focus:ring-slate-900 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
              />
              <button
                type="button"
                aria-label="Tambah emblem"
                onClick={() => setJumlahEmblem((n) => Math.min(6, n + 1))}
                disabled={jumlahEmblem >= 6}
                className="w-11 h-11 rounded-r-md bg-slate-900 text-white text-lg font-bold hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
              >
                +
              </button>
            </div>
          </div>

          <fieldset>
            <legend className="text-sm font-semibold text-slate-900 mb-3">Sablon</legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {SABLON_JENIS.map((sj) => {
                const on = sablonJenis === sj.id;
                return (
                  <label key={sj.id} className={`${tileBase} block ${on ? tileOn : tileOff}`}>
                    <input
                      type="radio"
                      name="sablon-jenis"
                      value={sj.id}
                      checked={on}
                      onChange={() => {
                        setSablonJenis(sj.id);
                        if (sj.id === 'tidak') setSablonPosisi([]);
                        else if (sablonPosisi.length === 0) setSablonPosisi(['depan']);
                      }}
                      className="sr-only"
                    />
                    <span className="block text-sm font-semibold text-slate-900">{sj.label}</span>
                    <span className="mt-0.5 block text-xs text-slate-600 tabular-nums">
                      {sj.harga ? `+${formatRupiah(sj.harga)} per titik` : 'tanpa biaya'}
                    </span>
                  </label>
                );
              })}
            </div>
            {sablonJenis !== 'tidak' && (
              <fieldset className="mt-4">
                <legend className="text-sm text-slate-700 mb-2">Titik sablon</legend>
                <div className="grid grid-cols-3 gap-2.5 max-w-md">
                  {SABLON_POSISI.map((p) => (
                    <OptionTile
                      key={p.id}
                      label={p.label}
                      checked={sablonPosisi.includes(p.id)}
                      onChange={() => setSablonPosisi((prev) => toggleIn(prev, p.id))}
                    />
                  ))}
                </div>
              </fieldset>
            )}
          </fieldset>

          <fieldset>
            <legend className="text-sm font-semibold text-slate-900 mb-3">Tambahan</legend>
            {!kategori ? (
              <p className="text-sm text-slate-600">Opsi tambahan menyesuaikan jenis pakaian yang dipilih.</p>
            ) : tambahanTersedia.length === 0 ? (
              <p className="text-sm text-slate-600">Belum ada opsi tambahan untuk {kategori}.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {tambahanTersedia.map((t) => (
                  <OptionTile
                    key={t.id}
                    label={t.label}
                    hint={`+${formatRupiah(t.harga)}`}
                    checked={tambahan.includes(t.id)}
                    onChange={() => setTambahan((prev) => toggleIn(prev, t.id))}
                  />
                ))}
              </div>
            )}
          </fieldset>
        </Section>

        <Section
          id="bagian-desain"
          title="Desain dan catatan"
          desc="Mockup, file vektor, atau foto sketsa di kertas. Tim pola mencocokkan ukuran logo dari berkas ini."
        >
          <div>
            <p id="desain-label" className="text-sm font-semibold text-slate-900 mb-3">
              Berkas desain <span className="text-rose-600" aria-hidden="true">*</span>
            </p>

            {fileDesain ? (
              <div className="flex items-center gap-4 rounded-md bg-white p-3 ring-1 ring-slate-200">
                {filePreview ? (
                  <img
                    src={filePreview}
                    alt={`Pratinjau ${fileDesain.name}`}
                    className="w-16 h-16 rounded object-cover bg-slate-100 shrink-0"
                  />
                ) : (
                  <span className="w-16 h-16 rounded bg-slate-100 shrink-0 flex items-center justify-center text-xs font-bold uppercase text-slate-600">
                    {fileDesain.name.split('.').pop()}
                  </span>
                )}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">{fileDesain.name}</p>
                  <p className="text-xs text-slate-600 tabular-nums">{formatUkuranFile(fileDesain.size)}</p>
                </div>
                <div className="flex shrink-0">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[44px] px-3 text-sm font-semibold text-slate-700 underline underline-offset-2 hover:text-slate-950"
                  >
                    Ganti
                  </button>
                  <button
                    type="button"
                    onClick={hapusFile}
                    className="min-h-[44px] px-3 text-sm font-semibold text-rose-700 underline underline-offset-2 hover:text-rose-900"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="file-desain"
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  handleFileChange(e.dataTransfer.files?.[0]);
                }}
                className={`flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5 rounded-md border-2 border-dashed px-5 py-6 cursor-pointer transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-slate-900 ${
                  isDragging
                    ? 'border-slate-900 bg-amber-50'
                    : errors.file
                    ? 'border-rose-400 bg-white'
                    : 'border-slate-300 bg-white hover:border-slate-500'
                }`}
              >
                <span className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-md bg-slate-900 text-sm font-semibold text-white self-start sm:self-auto">
                  Pilih berkas
                </span>
                <span className="text-sm text-slate-600">
                  atau seret ke sini. JPG, PNG, PDF, atau ZIP, maksimal {MAKS_DESAIN_MB} MB.
                  <span className="block text-xs mt-0.5">File CorelDRAW atau Illustrator? Masukkan ke ZIP dulu.</span>
                </span>
              </label>
            )}
            <input
              ref={fileInputRef}
              id="file-desain"
              type="file"
              accept=".jpg,.jpeg,.png,.pdf,.zip"
              aria-labelledby="desain-label"
              className="sr-only"
              onChange={(e) => handleFileChange(e.target.files?.[0])}
            />
            <FieldError>{errors.file || fieldErrors.file_desain?.[0]}</FieldError>
          </div>

          <div>
            <label htmlFor="catatan-pesanan" className="block text-sm font-semibold text-slate-900 mb-3">
              Catatan untuk tim produksi <span className="font-normal text-slate-600">(opsional)</span>
            </label>
            <textarea
              id="catatan-pesanan"
              rows={4}
              maxLength={2000}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Misal: logo dada kiri 7 x 7 cm, bendera di lengan kanan, kancing warna senada."
              className="block w-full rounded-md border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 resize-y focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-transparent"
            />
            <FieldError>{fieldErrors.catatan_pesanan?.[0]}</FieldError>
          </div>
        </Section>

        <Section id="bagian-kirim" title="Pengiriman" desc="Ongkos kirim belum termasuk dalam perkiraan harga dan dikonfirmasi admin.">
          <fieldset>
            <legend className="text-sm font-semibold text-slate-900 mb-3">
              Cara menerima pesanan <span className="text-rose-600" aria-hidden="true">*</span>
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {[['ambil', 'Ambil di workshop', ALAMAT_WORKSHOP], ['kirim', 'Kirim ke alamat', 'Lewat ekspedisi']].map(([id, label, hint]) => (
                <OptionTile
                  key={id}
                  type="radio"
                  name="metode"
                  label={label}
                  hint={hint}
                  checked={metode === id}
                  onChange={() => {
                    setMetode(id);
                    clearError('kirim');
                  }}
                />
              ))}
            </div>
            {metode === 'kirim' && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-medium text-slate-900">
                  <span className="block mb-1.5">Nama penerima</span>
                  <input className={inputClass} value={penerima.nama} onChange={ubahPenerima('nama')} maxLength={100} autoComplete="name" required />
                </label>
                <label className="text-sm font-medium text-slate-900">
                  <span className="block mb-1.5">Nomor telepon</span>
                  <input className={inputClass} type="tel" value={penerima.telepon} onChange={ubahPenerima('telepon')} maxLength={20} autoComplete="tel" required />
                </label>
                <label className="sm:col-span-2 text-sm font-medium text-slate-900">
                  <span className="block mb-1.5">Alamat lengkap</span>
                  <textarea className={inputClass} rows={3} value={penerima.alamat} onChange={ubahPenerima('alamat')} maxLength={500} autoComplete="street-address" placeholder="Jalan, nomor, kelurahan, kecamatan, kota, kode pos" required />
                </label>
              </div>
            )}
            <FieldError>
              {errors.kirim || ['metode_pengiriman', 'nama_penerima', 'telepon_penerima', 'alamat_pengiriman'].map((k) => fieldErrors[k]?.[0]).find(Boolean)}
            </FieldError>
          </fieldset>
        </Section>
      </div>

      <aside id="ringkasan" aria-labelledby="ringkasan-judul" className="lg:sticky lg:top-24 scroll-mt-24">
        <div className="rounded-lg bg-white">
          <div className="p-5">
            <h2 id="ringkasan-judul" className="text-base font-bold text-slate-900">Ringkasan pesanan</h2>

            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="grid grid-cols-[5.5rem_1fr] gap-2">
                <dt className="text-slate-600">Pakaian</dt>
                <dd className="text-slate-900 font-medium">{kategori || '–'}</dd>
              </div>
              <div className="grid grid-cols-[5.5rem_1fr] gap-2">
                <dt className="text-slate-600">Bahan</dt>
                <dd className="text-slate-900 font-medium break-words">{jenisBahan || '–'}</dd>
              </div>
              <div className="grid grid-cols-[5.5rem_1fr] gap-2">
                <dt className="text-slate-600">Warna</dt>
                <dd className="text-slate-900 font-medium">
                  {warnaUtama ? (
                    <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
                      {[warnaUtama, warnaKombinasi].filter(Boolean).map((w, i) => (
                        <span key={w.hex} className="inline-flex items-center gap-1.5">
                          {i > 0 && <span className="text-slate-500">+</span>}
                          <span aria-hidden="true" className="w-3.5 h-3.5 rounded-sm ring-1 ring-slate-300" style={{ backgroundColor: w.hex }} />
                          {w.name}
                        </span>
                      ))}
                    </span>
                  ) : (
                    '–'
                  )}
                </dd>
              </div>
              <div className="grid grid-cols-[5.5rem_1fr] gap-2">
                <dt className="text-slate-600">Jumlah</dt>
                <dd className="text-slate-900 font-medium tabular-nums">
                  {totalPcs > 0 ? (
                    <>
                      {totalPcs} pcs
                      <span className="block text-xs font-normal text-slate-600">
                        {ukuranTerisi.map(([s, n]) => `${s} ${n}`).join(', ')}
                      </span>
                    </>
                  ) : (
                    '–'
                  )}
                </dd>
              </div>

              {layananDipilih && (
                <>
                  <div className="grid grid-cols-[5.5rem_1fr] gap-2">
                    <dt className="text-slate-600">Minimal</dt>
                    <dd className="text-slate-900 font-medium tabular-nums">
                      {minimalOrder} pcs per desain
                      {totalPcs > 0 && totalPcs < minimalOrder && (
                        <span className="block text-xs text-rose-800">Kurang {minimalOrder - totalPcs} pcs</span>
                      )}
                    </dd>
                  </div>
                  <div className="grid grid-cols-[5.5rem_1fr] gap-2">
                    <dt className="text-slate-600">Pengerjaan</dt>
                    <dd className="text-slate-900 font-medium tabular-nums">
                      Sekitar {layananDipilih.estimasi_hari} hari kerja
                      <span className="block text-xs font-normal text-slate-600">
                        Senin-Sabtu, dihitung setelah disetujui admin
                      </span>
                    </dd>
                  </div>
                </>
              )}
              <div className="grid grid-cols-[5.5rem_1fr] gap-2">
                <dt className="text-slate-600">Desain</dt>
                <dd className="text-slate-900 font-medium truncate">{fileDesain ? fileDesain.name : '–'}</dd>
              </div>
            </dl>
          </div>

          <div className="bg-slate-100 p-5 rounded-b-lg" aria-live="polite">
            {!estimasi ? (
              <p className="text-sm text-slate-600">Perkiraan harga muncul setelah jenis pakaian dipilih.</p>
            ) : (
              <>
                <dl className="space-y-1.5 text-sm">
                  {estimasi.rincian.map((r) => (
                    <div key={r.label} className="flex justify-between gap-3">
                      <dt className="text-slate-600">{r.label}</dt>
                      <dd className={`tabular-nums shrink-0 ${r.nilai < 0 ? 'text-emerald-800' : 'text-slate-900'}`}>
                        {formatRupiah(r.nilai)}
                      </dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-3 pt-2 font-semibold">
                    <dt className="text-slate-900">Per pcs</dt>
                    <dd className="text-slate-900 tabular-nums">{formatRupiah(estimasi.hargaSatuan)}</dd>
                  </div>
                </dl>
                <div className="mt-4 flex items-end justify-between gap-3">
                  <span className="text-sm text-slate-700">
                    Perkiraan total
                    {totalPcs > 0 && <span className="block text-xs text-slate-600 tabular-nums">{totalPcs} pcs</span>}
                  </span>
                  <span className="text-2xl font-black text-slate-950 tabular-nums tracking-tight">
                    {totalPcs > 0 ? formatRupiah(estimasi.total) : '–'}
                  </span>
                </div>
                {totalPcs === 0 && (
                  <p className="mt-2 text-xs text-slate-600">Total dihitung setelah jumlah per ukuran diisi.</p>
                )}
                {!estimasi.bahanKnown && jenisBahan && (
                  <p className="mt-2 text-xs text-amber-900">Selisih harga untuk bahan "{jenisBahan}" dikonfirmasi admin.</p>
                )}
              </>
            )}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {error && (
            <p role="alert" className="rounded-md bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800">
              {error}
            </p>
          )}

          {kekurangan.length > 0 && (
            <p className="text-sm text-slate-600">
              Belum diisi:{' '}
              {kekurangan.map((k, i) => (
                <React.Fragment key={k}>
                  {i > 0 && ', '}
                  <a
                    href={`#${SECTION_OF[k]}`}
                    className={`underline underline-offset-2 hover:text-slate-950 ${errors[k] ? 'text-rose-700 font-medium' : ''}`}
                  >
                    {LABEL_SALAH[k].toLowerCase()}
                  </a>
                </React.Fragment>
              ))}
              .
            </p>
          )}

          {insufficient && (
            <p role="alert" className="text-sm text-rose-800">
              {remaining === 0 ? 'Stok habis. ' : 'Jumlah melebihi stok. '}
              <a className="underline font-semibold" href={remaining === 0 ? '#bagian-pakaian' : '#bagian-ukuran'}>
                {remaining === 0 ? 'Ganti bahan' : 'Sesuaikan jumlah'}
              </a>
            </p>
          )}
          <Button disabled={insufficient} type="submit" variant="accent" size="lg" loading={loading} className="w-full font-bold">
            Kirim pesanan
          </Button>
          <p className="text-xs text-slate-600 leading-relaxed">
            Resi terbit setelah pesanan dikirim. Produksi menunggu persetujuan admin setelah desain, bahan, dan harga diperiksa.
          </p>
        </div>
      </aside>
    </form>
  );
}

export default OrderForm;
