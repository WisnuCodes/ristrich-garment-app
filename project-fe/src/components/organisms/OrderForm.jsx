import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import StockDirectory from '../molecules/StockDirectory';
import { useStokBahan } from '../../hooks/useStokBahan';
import Button from '../atoms/Button';
import RupiahBergerak from '../atoms/RupiahBergerak';
import { IkonFotoTambah, IkonKurang, IkonPaket, IkonPerbesar, IkonProduk, IkonSudutBawah, IkonTambah, IkonTruk, jenisProduk } from '../atoms/ikon';
import { gayaKain } from '../molecules/AdeganLacak';
import BagianPesan from '../molecules/BagianPesan';
import Busana from '../molecules/Busana';
import SizeCounter from '../molecules/SizeCounter';
import ColorPicker from '../molecules/ColorPicker';
import { KartuDraf, StatusDraf } from '../molecules/DrafPesanan';
import LangkahPesan from '../molecules/LangkahPesan';
import MeteranJumlah from '../molecules/MeteranJumlah';
import Pemberitahuan from '../molecules/Pemberitahuan';
import GambarLetak from '../molecules/GambarLetak';
import Pilihan from '../molecules/Pilihan';
import { TepiJahit } from '../molecules/LabelJahit';
import PratinjauBaju, { BajuBertitik } from '../molecules/PratinjauBaju';
import RincianHarga from '../molecules/RincianHarga';
import Tenunan, { anyamanKain } from '../molecules/Tenunan';
import PanggungPesan from './PanggungPesan';
import {
  BORDIR_POSISI,
  FABRIC_COLORS,
  HARGA_EMBLEM,
  SABLON_JENIS,
  SABLON_POSISI,
  tambahanProduk,
  hitungEstimasi,
  formatRupiah,
} from '../../constants/orderOptions';
import { usePesananStore } from '../../stores/pesananStore';
import { useAuthStore } from '../../stores/authStore';
import { ALAMAT_WORKSHOP } from '../../constants/kontak';
import { alamatService } from '../../services/alamatService';
import { usePesanan } from '../../hooks/usePesanan';
import { useSimpanDraf } from '../../hooks/useSimpanDraf';

// Harus sama dengan aturan mimes file_desain di StorePesananRequest.
const EKSTENSI_DESAIN = ['jpg', 'jpeg', 'png', 'pdf', 'zip'];
const MAKS_DESAIN_MB = 10;

/** Tulisan tombol di bilah harga, menunjuk isian pertama yang masih kosong. */
const AJAKAN = {
  kategori: 'Pilih pakaian',
  bahan: 'Pilih bahan',
  warna: 'Pilih warna',
  ukuran: 'Isi jumlah',
  file: 'Unggah desain',
  kirim: 'Pilih pengiriman',
};

const SECTION_OF = {
  kategori: 'bagian-pakaian',
  bahan: 'bagian-pakaian',
  warna: 'bagian-warna',
  ukuran: 'bagian-ukuran',
  file: 'bagian-desain',
  kirim: 'bagian-kirim',
};

const LANGKAH = [
  ['bagian-pakaian', 'Pakaian'],
  ['bagian-warna', 'Warna'],
  ['bagian-ukuran', 'Ukuran'],
  ['bagian-logo', 'Logo'],
  ['bagian-desain', 'Desain'],
  ['bagian-kirim', 'Kirim'],
];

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

const LABEL = 'text-base font-semibold text-slate-950';

const keBagian = (id) => document.getElementById(id)?.scrollIntoView({
  behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  block: 'start',
});

function FieldError({ children }) {
  if (!children) return null;
  return <p role="alert" className="mt-3 text-sm font-semibold text-rose-700">{children}</p>;
}

/** Label pilihan yang tersimpan di pesanan, dikembalikan ke id di formulir. */
const idDari = (daftar, label = []) => daftar.filter((x) => label?.includes(x.label)).map((x) => x.id);

/** Pilihan dari tautan "Pesan", dipisah koma. Id yang tidak dikenal diabaikan. */
const idDariTautan = (daftar, teks) => daftar.map((x) => x.id).filter((id) => teks?.split(',').includes(id));

/** `awal` mengisi formulir dari pesanan lama; `ubah` menyimpan ke pesanan itu, bukan membuat yang baru.
 *  `draf` adalah isian yang belum dikirim; `drafDipakai` memasukkannya ke formulir, selain itu hanya ditawarkan. */
export function OrderForm({ produk, onSuccess, initialKategori = '', initialWarna, initialBahan, initialBordir, initialSablon, initialPosisi, initialTambahan, awal = null, ubah = false, draf: drafAda = null, drafDipakai = false, drafFokus = false, onGantiDraf, children }) {
  const fileInputRef = useRef(null);
  const { draftSizes, totalPcs, resetDraft, setSizes } = usePesananStore();
  const { submitOrder, loading, error, fieldErrors } = usePesanan();

  const draf = drafDipakai ? drafAda : null;
  // Tautan dari portofolio membawa kategori ("Kemeja"), bukan nama produknya.
  const jenisAwal = !awal && !draf && jenisProduk(initialKategori);
  const produkAwal = produk.find((p) => p.nama_layanan === (draf ? draf.kategori : awal?.kategori_pakaian || initialKategori))
    || (jenisAwal && produk.find((p) => jenisProduk(p.nama_layanan) === jenisAwal));
  const detail = awal?.detail_produksi || {};
  const [kategori, setKategori] = useState(produkAwal?.nama_layanan || '');
  const [jenisBahan, setJenisBahan] = useState(() => {
    // Bahan di draf bisa sudah dihapus admin. Dikosongkan supaya dipilih lagi, tidak diganti diam-diam.
    if (draf) return produkAwal && (draf.bahanLain || produkAwal.bahan?.some((b) => b.nama === draf.jenisBahan)) ? draf.jenisBahan : '';
    return (produkAwal && awal?.jenis_bahan) || produkAwal?.bahan?.find((b) => b.nama === initialBahan)?.nama || produkAwal?.bahan?.[0]?.nama || '';
  });
  const [bahanLain, setBahanLain] = useState(
    draf ? Boolean(produkAwal && draf.bahanLain) : Boolean(produkAwal && awal && !produkAwal.bahan?.some((b) => b.nama === awal.jenis_bahan))
  );
  const [warnaUtama, setWarnaUtama] = useState(draf ? draf.warnaUtama : detail.warna_utama || FABRIC_COLORS.find((c) => c.name === initialWarna) || null);
  const [warnaKombinasi, setWarnaKombinasi] = useState(draf ? draf.warnaKombinasi : detail.warna_kombinasi || null);
  const [kombinasi, setKombinasi] = useState(draf ? draf.kombinasi : Boolean(warnaKombinasi));
  const [bordir, setBordir] = useState(draf ? draf.bordir : awal ? idDari(BORDIR_POSISI, detail.bordir) : idDariTautan(BORDIR_POSISI, initialBordir));
  const [jumlahEmblem, setJumlahEmblem] = useState(draf ? draf.jumlahEmblem : detail.jumlah_emblem || 0);
  const [sablonJenis, setSablonJenis] = useState(draf ? draf.sablonJenis : (awal ? idDari(SABLON_JENIS, [detail.sablon?.jenis]) : idDariTautan(SABLON_JENIS, initialSablon))[0] || 'tidak');
  const [sablonPosisi, setSablonPosisi] = useState(draf ? draf.sablonPosisi : awal ? idDari(SABLON_POSISI, detail.sablon?.posisi) : idDariTautan(SABLON_POSISI, initialPosisi));
  const [tambahan, setTambahan] = useState(draf ? draf.tambahan.filter((id) => produkAwal?.tambahan?.includes(id)) : awal ? idDari(tambahanProduk(produkAwal), detail.tambahan) : idDariTautan(tambahanProduk(produkAwal), initialTambahan));
  const [catatan, setCatatan] = useState(draf?.catatan || awal?.catatan_pesanan || '');
  const [fileDesain, setFileDesain] = useState(draf?.berkas || null);
  const [filePreview, setFilePreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [errors, setErrors] = useState({});
  const [intip, setIntip] = useState('');
  const [lihatBaju, setLihatBaju] = useState(false);
  const tutupBaju = useCallback(() => setLihatBaju(false), []);
  const user = useAuthStore((s) => s.user);
  const [metode, setMetode] = useState(draf?.metode || awal?.metode_pengiriman || '');
  const drafKirim = draf?.metode === 'kirim';
  const [penerima, setPenerima] = useState(drafKirim ? draf.penerima : {
    nama: awal?.nama_penerima || user?.name || '',
    telepon: awal?.telepon_penerima || user?.phone_number || '',
    alamat: awal?.alamat_pengiriman || '',
  });
  const [daftarAlamat, setDaftarAlamat] = useState([]);
  const [alamatDipilih, setAlamatDipilih] = useState(drafKirim ? draf.alamatDipilih : null);
  const [simpanAlamat, setSimpanAlamat] = useState(Boolean(draf?.simpanAlamat));
  const pakaiAlamat = (a) => {
    setAlamatDipilih(a?.id ?? null);
    setPenerima(a
      ? { nama: a.nama_penerima, telepon: a.telepon, alamat: a.alamat }
      : { nama: user?.name || '', telepon: user?.phone_number || '', alamat: '' });
    clearError('kirim');
  };
  // Gagal memuat alamat tersimpan tidak menghalangi pesanan; alamat tetap bisa diketik.
  useEffect(() => {
    if (user?.role !== 'pelanggan') return;
    alamatService.daftar().then(({ data }) => {
      setDaftarAlamat(data);
      if (drafKirim) {
        setAlamatDipilih((id) => (data.some((a) => a.id === id) ? id : null));
        return;
      }
      const lama = awal?.alamat_pengiriman;
      const cocok = data.find((a) => (lama ? a.alamat === lama && a.nama_penerima === awal.nama_penerima && a.telepon === awal.telepon_penerima : a.utama));
      if (cocok) pakaiAlamat(cocok);
    }).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const alamatLengkap = penerima.nama.trim() && /^\+?[0-9][0-9 -]{7,18}$/.test(penerima.telepon.trim()) && penerima.alamat.trim().length >= 15;
  const ubahPenerima = (key) => (e) => {
    setPenerima((prev) => ({ ...prev, [key]: e.target.value }));
    clearError('kirim');
  };

  useEffect(() => {
    setSizes(draf?.ukuran || awal?.rincian_ukuran);
    return resetDraft;
  }, [draf, awal, setSizes, resetDraft]);

  useEffect(() => {
    if (!fileDesain?.type.startsWith('image/')) return undefined;
    const alamatGambar = URL.createObjectURL(fileDesain);
    setFilePreview(alamatGambar);
    return () => {
      URL.revokeObjectURL(alamatGambar);
      setFilePreview(null);
    };
  }, [fileDesain]);

  const isian = {
    kategori, jenisBahan, bahanLain, warnaUtama, warnaKombinasi, kombinasi, bordir, jumlahEmblem, sablonJenis, sablonPosisi, tambahan, catatan,
    metode, ukuran: draftSizes, asal: window.location.search,
    ...(metode === 'kirim' && { penerima, alamatDipilih, simpanAlamat }),
  };
  const { status: statusDraf, hapus: hapusDraf } = useSimpanDraf(onGantiDraf && user?.id, isian, fileDesain, Boolean(draf));

  const desainLama = awal?.file_desain && !fieldErrors.file_desain ? awal.file_desain : null;
  const layananDipilih = produk.find((p) => p.nama_layanan === kategori);
  const minimalOrder = layananDipilih?.minimal_order || 1;

  const { items: stock, failed: stockFailed, refresh: refreshStock } = useStokBahan();
  const findStock = name => stock?.find(item => item.nama.toLowerCase() === name.trim().toLowerCase());
  const selectedStock = findStock(jenisBahan);
  const remaining = selectedStock?.tersedia;
  const insufficient = remaining === 0 || (selectedStock?.ukuran
    ? Object.entries(draftSizes).some(([size, qty]) => qty > selectedStock.ukuran[size])
    : remaining != null && totalPcs > remaining);
  const stockMessage = stockFailed ? 'Stok gagal dimuat' : !stock ? 'Memuat stok...' : null;

  const daftarBahan = layananDipilih?.bahan || [];
  const tambahanTersedia = tambahanProduk(layananDipilih);
  const warnaKain = warnaKombinasi
    ? `${formatWarna(warnaUtama)} kombinasi ${formatWarna(warnaKombinasi)}`
    : formatWarna(warnaUtama);

  const estimasi = useMemo(
    () => hitungEstimasi({ produk: layananDipilih, jenisBahan, bordir, jumlahEmblem, sablonJenis, sablonPosisi, tambahan, totalPcs }),
    [layananDipilih, jenisBahan, bordir, jumlahEmblem, sablonJenis, sablonPosisi, tambahan, totalPcs]
  );

  const ukuranTerisi = Object.entries(draftSizes).filter(([, n]) => n > 0);

  const kekurangan = [
    !kategori && 'kategori',
    !jenisBahan.trim() && 'bahan',
    !warnaUtama && 'warna',
    totalPcs < minimalOrder && 'ukuran',
    !fileDesain && !desainLama && 'file',
    (!metode || (metode === 'kirim' && !alamatLengkap)) && 'kirim',
  ].filter(Boolean);

  const clearError = (key) => setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

  const handleKategoriChange = (val) => {
    setKategori(val);
    setBahanLain(false);
    const baru = produk.find((p) => p.nama_layanan === val);
    setJenisBahan(baru.bahan?.find((b) => findStock(b.nama)?.tersedia !== 0)?.nama || '');
    setTambahan((prev) => prev.filter((id) => baru.tambahan?.includes(id)));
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
    clearError('file');
  };

  const hapusFile = () => {
    setFileDesain(null);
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
        file: !fileDesain && !desainLama && 'Unggah desain atau sketsa, foto dari HP juga boleh.',
        kirim: !metode
          ? 'Pilih ambil di workshop atau dikirim.'
          : metode === 'kirim' && !alamatLengkap && 'Isi nama, nomor telepon yang benar, dan alamat lengkap penerima.',
      };
      setErrors(next);
      keBagian(SECTION_OF[kekurangan[0]]);
      return;
    }

    const formData = new FormData();
    formData.append('kategori_pakaian', kategori);
    formData.append('jenis_bahan', jenisBahan.trim());
    formData.append('warna_kain', warnaKain);
    formData.append('rincian_ukuran', JSON.stringify(draftSizes));
    if (fileDesain) formData.append('file_desain', fileDesain);
    else if (!ubah) formData.append('desain_dari', awal.id);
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
      const createdOrder = await submitOrder(formData, ubah ? awal.id : null);
      if (metode === 'kirim' && !alamatDipilih && simpanAlamat) {
        await alamatService.simpan({
          label: `Alamat ${daftarAlamat.length + 1}`, nama_penerima: penerima.nama.trim(), telepon: penerima.telepon.trim(), alamat: penerima.alamat.trim(),
        }).catch(() => {});
      }
      await hapusDraf();
      resetDraft();
      onSuccess?.(createdOrder);
    } catch {
      refreshStock();
      keBagian('bagian-periksa');
    }
  };

  const gantiDraf = () => {
    // Dikosongkan dulu. Kalau tidak, formulir baru sempat membaca ukuran lama dan menimpa draf dengan isian kosong.
    resetDraft();
    onGantiDraf(drafDipakai && { ...isian, berkas: fileDesain, waktu: Date.now() });
  };

  const pratinjau = { kategori, warna: warnaKain, bordir, sablon: sablonJenis === 'tidak' ? [] : sablonPosisi, tambahan };
  const alihBordir = (id) => setBordir((prev) => toggleIn(prev, id));
  const kurang = (id) => kekurangan.some((k) => SECTION_OF[k] === id);
  const salah = (id) => kekurangan.some((k) => SECTION_OF[k] === id && errors[k]);
  const adaLogo = bordir.length > 0 || jumlahEmblem > 0 || sablonJenis !== 'tidak' || tambahan.length > 0;

  let lanjut = null;
  if (insufficient) lanjut = remaining === 0 ? ['bagian-pakaian', 'Ganti bahan'] : ['bagian-ukuran', 'Kurangi jumlah'];
  else if (kekurangan.length) {
    const k = kekurangan[0];
    let ajakan = AJAKAN[k];
    if (k === 'ukuran' && totalPcs > 0) ajakan = `Tambah ${minimalOrder - totalPcs} pcs`;
    if (k === 'kirim' && metode) ajakan = 'Lengkapi alamat';
    lanjut = [SECTION_OF[k], ajakan];
  }

  // Logo boleh dilewati, jadi tidak ikut dihitung.
  const wajib = LANGKAH.filter(([id]) => id !== 'bagian-logo');
  const maju = wajib.filter(([id]) => !kurang(id)).length / wajib.length;

  const pekerjaan = [
    ...BORDIR_POSISI.filter((p) => bordir.includes(p.id)).map((p) => `Bordir ${p.label.toLowerCase()}`),
    jumlahEmblem > 0 && `${jumlahEmblem} emblem tempel`,
    sablonJenis !== 'tidak' && [`Sablon ${SABLON_JENIS.find((s) => s.id === sablonJenis).label.toLowerCase()}`, ...SABLON_POSISI.filter((p) => sablonPosisi.includes(p.id)).map((p) => p.label.toLowerCase())].join(' '),
    ...tambahanTersedia.filter((t) => tambahan.includes(t.id)).map((t) => t.label),
  ].filter(Boolean).join(', ');
  const tujuan = metode === 'ambil' ? `Ambil di workshop, ${ALAMAT_WORKSHOP}` : metode === 'kirim' && alamatLengkap && `${penerima.nama.trim()}, ${penerima.alamat.trim()}`;
  const rangkuman = [
    ['Pakaian', kategori, 'bagian-pakaian'],
    ['Bahan', jenisBahan, 'bagian-pakaian'],
    ['Warna', [warnaUtama, warnaKombinasi].filter(Boolean).map((w) => w.name).join(' + '), 'bagian-warna'],
    ['Jumlah', totalPcs > 0 && `${totalPcs} pcs: ${ukuranTerisi.map(([s, n]) => `${s} ${n}`).join(', ')}`, 'bagian-ukuran'],
    ['Logo dan tambahan', pekerjaan || 'Tanpa logo dan tambahan', 'bagian-logo'],
    ['Desain', fileDesain?.name || (desainLama && `Dari ${awal.kode_resi}`), 'bagian-desain'],
    ['Pengiriman', tujuan, 'bagian-kirim'],
  ];

  return (
    <form onSubmit={handleSubmit} noValidate className="pesan -mb-24" style={gayaKain(warnaKain)}>
      <div className="pesan-isi">
        {children}
        {drafAda && <KartuDraf draf={drafAda} dipakai={drafDipakai} fokus={drafFokus} onGanti={gantiDraf} />}
        {onGantiDraf && <StatusDraf status={statusDraf} />}
        <LangkahPesan maju={maju} langkah={LANGKAH.map(([id, label]) => ({ id, label, lengkap: id === 'bagian-logo' ? adaLogo : !kurang(id), salah: salah(id) }))} />

        <BagianPesan id="bagian-pakaian" nomor={1} judul="Pakaian dan bahan" keterangan="Harga di bawah nama adalah harga dasar per pcs." lengkap={!kurang('bagian-pakaian')} salah={salah('bagian-pakaian')}>
          <fieldset>
            <legend className="sr-only">Jenis pakaian</legend>
            <div className="pakaian-lembar">
              {produk.map(({ id, nama_layanan: nama, harga_dasar: harga }, i) => {
                const jenis = jenisProduk(nama);
                const dipilih = kategori === nama;
                return (
                  <label key={id} className="pakaian-kartu" style={{ '--i': i }} onPointerEnter={() => !kategori && setIntip(jenis)} onFocus={() => !kategori && setIntip(jenis)}>
                    <input type="radio" name="kategori" value={nama} checked={dipilih} onChange={() => handleKategoriChange(nama)} className="sr-only" />
                    <span className="pakaian-gambar">
                      {jenis ? <Busana jenis={jenis} warna={warnaKain} tahap={dipilih ? 4 : 0} logo={false} gantungan viewBox="20 -8 360 408" /> : <IkonProduk nama={nama} sx={{ fontSize: 56 }} />}
                    </span>
                    <span className="block text-[15px] font-semibold leading-snug">{nama}</span>
                    <span className="mt-0.5 block text-sm tabular-nums">{harga ? formatRupiah(harga) : 'Harga dari admin'}</span>
                  </label>
                );
              })}
            </div>
            <FieldError>{errors.kategori || fieldErrors.kategori_pakaian?.[0]}</FieldError>
          </fieldset>

          <fieldset>
            <legend className="sr-only">Bahan kain</legend>
            <div className="flex flex-wrap items-center justify-between gap-x-3">
              <span aria-hidden="true" className={LABEL}>Bahan kain</span>
              <StockDirectory items={stock} failed={stockFailed} refresh={refreshStock} />
            </div>
            {!kategori ? (
              <p className="text-[15px] text-slate-700">Pilih pakaian dulu, bahannya menyesuaikan.</p>
            ) : (
              <>
                <div key={kategori} className="mt-2 grid gap-2 sm:grid-cols-2">
                  {[...daftarBahan, {}].map(({ nama, selisih }, i) => {
                    const habis = nama && findStock(nama)?.tersedia === 0;
                    return (
                      <label key={nama || 'lain'} className="bahan-kartu" style={{ '--i': i }}>
                        <input type="radio" name="bahan" disabled={Boolean(habis)} checked={nama ? !bahanLain && jenisBahan === nama : bahanLain}
                          onChange={() => {
                            setBahanLain(!nama);
                            setJenisBahan(nama || '');
                            clearError('bahan');
                          }} className="sr-only" />
                        <span aria-hidden="true" className="bahan-kain">
                          {nama ? <Tenunan anyaman={anyamanKain(nama)} warna="var(--kain)" className="h-full w-full" /> : <IkonTambah />}
                        </span>
                        <span className="min-w-0 py-2 pr-3">
                          <span className="block text-[15px] font-semibold leading-snug">{nama || 'Bahan lain'}</span>
                          <span className="block text-sm tabular-nums">
                            {habis ? 'Stok habis' : !nama ? 'Tulis sendiri namanya' : selisih ? `+${formatRupiah(selisih)}` : 'Harga dasar'}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
                {bahanLain && (
                  <label className={`${LABEL} spek-muncul mt-4 block`}>
                    Nama bahan
                    <input
                      type="text"
                      value={jenisBahan}
                      maxLength={100}
                      autoFocus
                      onChange={(e) => {
                        setJenisBahan(e.target.value);
                        clearError('bahan');
                      }}
                      placeholder="Misal Japan Drill atau bahan dari Anda sendiri"
                      className="pesan-input mt-1.5"
                    />
                  </label>
                )}
              </>
            )}
            <FieldError>{errors.bahan || fieldErrors.jenis_bahan?.[0]}</FieldError>
          </fieldset>
        </BagianPesan>

        <BagianPesan id="bagian-warna" nomor={2} judul="Warna kain" keterangan="Admin mengirim foto contoh kain sebelum dipotong, karena warna di layar bisa sedikit berbeda." lengkap={!kurang('bagian-warna')} salah={salah('bagian-warna')}>
          {jenisProduk(kategori) && (
            <div aria-hidden="true" className="baju-panggung h-56 rounded-xl py-2 lg:hidden">
              <BajuBertitik {...pratinjau} jenis={jenisProduk(kategori)} viewBox="20 8 360 392" className="h-full w-full" />
            </div>
          )}
          <ColorPicker
            label="Warna utama"
            bahan={jenisBahan}
            required
            value={warnaUtama}
            onChange={(c) => {
              setWarnaUtama(c);
              clearError('warna');
            }}
            error={errors.warna || fieldErrors.warna_kain?.[0]}
          />
          <div>
            <label className="saklar">
              <input type="checkbox" className="sr-only" checked={kombinasi} onChange={(e) => {
                setKombinasi(e.target.checked);
                if (!e.target.checked) setWarnaKombinasi(null);
              }} />
              <span aria-hidden="true" className="saklar-kancing" />
              Tambah warna kombinasi
            </label>
            {kombinasi && <div className="spek-muncul mt-4"><ColorPicker label="Warna kombinasi" bahan={jenisBahan} value={warnaKombinasi} onChange={setWarnaKombinasi} /></div>}
          </div>
        </BagianPesan>

        <BagianPesan id="bagian-ukuran" nomor={3} judul="Jumlah per ukuran" keterangan="Angka di bawah ukuran adalah lebar dada kali panjang badan." lengkap={!kurang('bagian-ukuran') && !insufficient} salah={salah('bagian-ukuran') || (insufficient && remaining > 0)}>
          <div>
            <SizeCounter jenis={jenisProduk(kategori)} warna={warnaKain} fabric={jenisBahan} stock={selectedStock} stockMessage={stockMessage} error={errors.ukuran || fieldErrors.rincian_ukuran?.[0]} />
            <MeteranJumlah jumlah={totalPcs} minimal={minimalOrder} potongan={Boolean(layananDipilih?.harga_dasar)} />
          </div>
        </BagianPesan>

        <BagianPesan id="bagian-logo" nomor={4} judul="Logo dan tambahan" keterangan="Boleh dilewati. Biayanya per pcs dan tidak kena potongan jumlah." lengkap={adaLogo}>
          <PratinjauBaju {...pratinjau} onTitik={alihBordir} className="mx-auto w-full max-w-72 lg:hidden" />
          <fieldset>
            <legend className={LABEL}>Bordir logo</legend>
            {kategori && <p className="mt-1 text-[15px] text-slate-700">Bisa juga ketuk titik di gambar baju.</p>}
            <div className="rinci-opsi mt-3">
              {BORDIR_POSISI.map((p) => <Pilihan key={p.id} label={p.label} harga={`+${formatRupiah(p.harga)}`} checked={bordir.includes(p.id)} onChange={() => alihBordir(p.id)} awal={<GambarLetak id={p.id} />} />)}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="min-w-0 max-w-sm">
              <label htmlFor="jumlah-emblem" className={LABEL}>Emblem tempel per pcs</label>
              <p className="mt-1 text-[15px] leading-6 text-slate-700">
                Dibordir terpisah lalu dijahit, misalnya bendera. {formatRupiah(HARGA_EMBLEM)} per emblem, maksimal 6.
              </p>
            </div>
            <div className="ukuran-atur w-40">
              <button type="button" aria-label="Kurangi emblem" onClick={() => setJumlahEmblem((n) => n - 1)} disabled={jumlahEmblem <= 0}><IkonKurang fontSize="small" /></button>
              <input id="jumlah-emblem" type="number" inputMode="numeric" min="0" max="6" value={jumlahEmblem}
                onChange={(e) => setJumlahEmblem(Math.min(6, Math.max(0, parseInt(e.target.value, 10) || 0)))} />
              <button type="button" aria-label="Tambah emblem" onClick={() => setJumlahEmblem((n) => n + 1)} disabled={jumlahEmblem >= 6}><IkonTambah fontSize="small" /></button>
            </div>
          </div>

          <fieldset>
            <legend className={LABEL}>Sablon</legend>
            <div className="rinci-opsi mt-3">
              {SABLON_JENIS.map((sj) => (
                <Pilihan key={sj.id} type="radio" name="sablon-jenis" label={sj.label} harga={sj.harga ? `+${formatRupiah(sj.harga)} per titik` : 'Tanpa biaya'} checked={sablonJenis === sj.id}
                  onChange={() => {
                    setSablonJenis(sj.id);
                    if (sj.id === 'tidak') setSablonPosisi([]);
                    else if (sablonPosisi.length === 0) setSablonPosisi(['depan']);
                  }} />
              ))}
            </div>
            {sablonJenis !== 'tidak' && (
              <fieldset className="spek-muncul mt-4">
                <legend className={LABEL}>Letak sablon</legend>
                <div className="rinci-opsi rinci-letak mt-2">
                  {SABLON_POSISI.map((p) => <Pilihan key={p.id} label={p.label} checked={sablonPosisi.includes(p.id)} onChange={() => setSablonPosisi((prev) => toggleIn(prev, p.id))} awal={<GambarLetak id={p.id} />} />)}
                </div>
              </fieldset>
            )}
          </fieldset>

          {tambahanTersedia.length > 0 && (
            <fieldset>
              <legend className={LABEL}>Tambahan</legend>
              <div className="rinci-opsi mt-3">
                {tambahanTersedia.map((t) => <Pilihan key={t.id} label={t.label} harga={`+${formatRupiah(t.harga)}`} checked={tambahan.includes(t.id)} onChange={() => setTambahan((prev) => toggleIn(prev, t.id))} />)}
              </div>
            </fieldset>
          )}
        </BagianPesan>

        <BagianPesan id="bagian-desain" nomor={5} judul="Desain dan catatan" keterangan="Tim pola mencocokkan ukuran logo dari berkas ini. Foto sketsa di kertas juga diterima." lengkap={!kurang('bagian-desain')} salah={salah('bagian-desain')}>
          <div>
            <p id="desain-label" className={LABEL}>Berkas desain<span className="text-rose-700" aria-hidden="true"> *</span></p>
            {fileDesain || desainLama ? (
              <div key={fileDesain?.name || 'lama'} className="unggah-berkas">
                {filePreview
                  ? <img src={filePreview} alt={`Pratinjau ${fileDesain.name}`} />
                  : <span aria-hidden="true">{(fileDesain?.name || desainLama).split('.').pop()}</span>}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-base font-semibold text-slate-950">{fileDesain ? fileDesain.name : `Desain ${awal.kode_resi}`}</p>
                  <p className="text-sm tabular-nums text-slate-700">{fileDesain ? formatUkuranFile(fileDesain.size) : 'Berkas yang tersimpan dipakai lagi.'}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>Ganti</Button>
                    {fileDesain && <Button variant="secondary" size="sm" onClick={hapusFile}>Hapus</Button>}
                  </div>
                </div>
              </div>
            ) : (
              <label
                htmlFor="file-desain"
                data-seret={isDragging || undefined}
                data-salah={Boolean(errors.file) || undefined}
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
                className="unggah"
              >
                <svg aria-hidden="true" className="unggah-tepi"><rect width="100%" height="100%" rx="8" /></svg>
                <IkonFotoTambah aria-hidden="true" sx={{ fontSize: 40 }} />
                <span className="min-w-0 flex-1">
                  <span className="block text-base font-semibold text-slate-950">{isDragging ? 'Lepas di sini' : 'Seret berkas ke sini'}</span>
                  <span className="block text-sm leading-6 text-slate-700">JPG, PNG, PDF, atau ZIP, maksimal {MAKS_DESAIN_MB} MB. File CorelDRAW atau Illustrator dimasukkan ke ZIP dulu.</span>
                </span>
                <span className="tombol tombol-primary tombol-md">Pilih berkas</span>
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
            <label htmlFor="catatan-pesanan" className={LABEL}>Catatan untuk tim produksi <span className="font-normal text-slate-700">(opsional)</span></label>
            <textarea
              id="catatan-pesanan"
              rows={3}
              maxLength={2000}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Misal logo dada kiri 7 x 7 cm, kancing warna senada."
              className="pesan-input mt-2 resize-y"
            />
            <FieldError>{fieldErrors.catatan_pesanan?.[0]}</FieldError>
          </div>
        </BagianPesan>

        <BagianPesan id="bagian-kirim" nomor={6} judul="Pengiriman" keterangan="Ongkos kirim belum termasuk harga dan dikabari admin." lengkap={!kurang('bagian-kirim')} salah={salah('bagian-kirim')}>
          <fieldset>
            <legend className="sr-only">Cara menerima pesanan</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {[['ambil', 'Ambil di workshop', ALAMAT_WORKSHOP, IkonPaket], ['kirim', 'Kirim ke alamat', 'Lewat ekspedisi', IkonTruk]].map(([id, label, hint, Ikon]) => (
                <label key={id} className="kirim-kartu" data-cara={id}>
                  <input type="radio" name="metode" className="sr-only" checked={metode === id} onChange={() => {
                    setMetode(id);
                    clearError('kirim');
                  }} />
                  <Ikon aria-hidden="true" sx={{ fontSize: 32 }} />
                  <span>
                    <span className="block text-base font-semibold">{label}</span>
                    <span className="block text-sm">{hint}</span>
                  </span>
                </label>
              ))}
            </div>
            {metode === 'kirim' && daftarAlamat.length > 0 && (
              <div role="radiogroup" aria-label="Alamat pengiriman" className="spek-muncul mt-4 grid gap-2">
                {[...daftarAlamat, null].map((a) => (
                  <label key={a?.id ?? 'lain'} className="alamat-pilih">
                    <input type="radio" name="alamat" checked={alamatDipilih === (a?.id ?? null)} onChange={() => pakaiAlamat(a)} className="mt-1 centang" />
                    {a ? (
                      <span className="min-w-0 text-[15px] leading-6">
                        <span className="font-semibold text-slate-950">{a.label}{a.utama && ', alamat utama'}</span>
                        <span className="block text-slate-800">{a.nama_penerima}, <span className="tabular-nums">{a.telepon}</span></span>
                        <span className="block whitespace-pre-line text-slate-700 [overflow-wrap:anywhere]">{a.alamat}</span>
                      </span>
                    ) : <span className="text-[15px] font-semibold leading-6 text-slate-950">Alamat lain</span>}
                  </label>
                ))}
              </div>
            )}
            {metode === 'kirim' && !alamatDipilih && (
              <div className="spek-muncul mt-5 grid gap-4 sm:grid-cols-2">
                <label className={LABEL}>
                  Nama penerima
                  <input className="pesan-input mt-1.5" value={penerima.nama} onChange={ubahPenerima('nama')} maxLength={100} autoComplete="name" required />
                </label>
                <label className={LABEL}>
                  Nomor telepon
                  <input className="pesan-input mt-1.5" type="tel" value={penerima.telepon} onChange={ubahPenerima('telepon')} maxLength={20} autoComplete="tel" required />
                </label>
                <label className={`${LABEL} sm:col-span-2`}>
                  Alamat lengkap
                  <textarea className="pesan-input mt-1.5" rows={3} value={penerima.alamat} onChange={ubahPenerima('alamat')} maxLength={500} autoComplete="street-address" placeholder="Jalan, nomor, kelurahan, kecamatan, kota, kode pos" required />
                </label>
                {daftarAlamat.length < 10 && (
                  <label className="saklar sm:col-span-2">
                    <input type="checkbox" className="sr-only" checked={simpanAlamat} onChange={(e) => setSimpanAlamat(e.target.checked)} />
                    <span aria-hidden="true" className="saklar-kancing" />
                    Simpan untuk pesanan berikutnya
                  </label>
                )}
              </div>
            )}
            <FieldError>
              {errors.kirim || ['metode_pengiriman', 'nama_penerima', 'telepon_penerima', 'alamat_pengiriman'].map((k) => fieldErrors[k]?.[0]).find(Boolean)}
            </FieldError>
          </fieldset>
        </BagianPesan>

        <BagianPesan id="bagian-periksa" nomor={7} judul={ubah ? 'Periksa lalu simpan' : 'Periksa lalu kirim'} lengkap={!lanjut}>
          <Pemberitahuan>{error}</Pemberitahuan>
          <div className="pesan-nota" data-tuntas={maju === 1 || undefined} style={{ '--jadi': maju }}>
            <TepiJahit />
            {jenisProduk(kategori) && (
              <div className="nota-kepala">
                <span aria-hidden="true" className="nota-baju"><BajuBertitik {...pratinjau} jenis={jenisProduk(kategori)} viewBox="30 30 340 366" className="h-full w-full" /></span>
                {estimasi && (
                  <p className="min-w-0">
                    <span className="block text-[15px] text-slate-700">{totalPcs > 0 ? (estimasi.bahanKnown ? 'Total' : 'Perkiraan total') : 'Harga per pcs'}</span>
                    <span className="block font-display text-3xl font-bold leading-tight tracking-tight tabular-nums sm:text-4xl"><RupiahBergerak nilai={totalPcs > 0 ? estimasi.total : estimasi.hargaSatuan} /></span>
                    {totalPcs > 0 && <span className="block text-[15px] tabular-nums text-slate-700">{totalPcs} pcs x {formatRupiah(estimasi.hargaSatuan)}, belum termasuk ongkos kirim</span>}
                  </p>
                )}
              </div>
            )}
            <dl className="text-[15px] leading-6">
              {rangkuman.map(([nama, nilai, id]) => (
                <div key={nama} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-b border-slate-300 py-3 sm:grid-cols-[10rem_minmax(0,1fr)_auto] sm:items-baseline">
                  <dt className="text-slate-700">{nama}</dt>
                  <dd className="col-start-1 font-semibold tabular-nums text-slate-950 [overflow-wrap:anywhere] sm:col-start-2">{nilai || <span className="text-rose-700">Belum diisi</span>}</dd>
                  <dd className="col-start-2 row-span-2 row-start-1 self-center sm:col-start-3 sm:row-span-1 sm:self-baseline">
                    <button type="button" onClick={() => keBagian(id)} aria-label={`${nilai ? 'Ubah' : 'Isi'} ${nama.toLowerCase()}`} className="-my-2.5 min-h-11 rounded px-1 font-semibold text-slate-950 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-700">{nilai ? 'Ubah' : 'Isi'}</button>
                  </dd>
                </div>
              ))}
              {layananDipilih && (
                <div className="grid py-3 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-x-4">
                  <dt className="text-slate-700">Pengerjaan</dt>
                  <dd className="font-semibold tabular-nums text-slate-950">Sekitar {layananDipilih.estimasi_hari} hari kerja (Senin-Sabtu) setelah disetujui admin</dd>
                </div>
              )}
            </dl>
            {estimasi && (
              <div className="mt-6 text-[15px] text-slate-800 xl:hidden">
                <h3 className={LABEL}>Rincian per pcs</h3>
                <RincianHarga baris={estimasi.rincian} />
              </div>
            )}
            {estimasi && !estimasi.bahanKnown && jenisBahan && (
              <p className="mt-4 text-[15px] font-semibold text-amber-900">Bahan "{jenisBahan}" di luar daftar harga, jadi totalnya ditetapkan admin sebelum Anda membayar.</p>
            )}
            <p className="mt-5 max-w-prose text-[15px] leading-6 text-slate-700">
              {ubah
                ? `Nomor pesanan tetap ${awal.kode_resi}. Admin diberi tahu bahwa rinciannya berubah.`
                : estimasi?.bahanKnown
                  ? 'Setelah pesanan dikirim, Anda memilih bayar DP 50% atau langsung lunas. Produksi dimulai setelah admin memeriksa desain dan bahan.'
                  : 'Resi terbit setelah pesanan dikirim. Produksi dimulai setelah admin memeriksa desain, bahan, dan harga.'}
              {!ubah && (
                <>
                  {' '}Dengan mengirim pesanan, Anda menyetujui{' '}
                  <Link to="/syarat-layanan" target="_blank" className="font-semibold text-slate-950 underline underline-offset-2">Syarat layanan</Link> dan{' '}
                  <Link to="/kebijakan-privasi" target="_blank" className="font-semibold text-slate-950 underline underline-offset-2">Kebijakan privasi</Link>.
                </>
              )}
            </p>
          </div>
        </BagianPesan>
      </div>

      <PanggungPesan {...pratinjau} bahan={!bahanLain && jenisBahan} estimasi={estimasi} intip={intip} onTitik={alihBordir} buka={lihatBaju} onTutup={tutupBaju}>
        <div className="spek-bayar pesan-bayar" style={{ '--t': maju }}>
          {jenisProduk(kategori) && (
            <button type="button" aria-expanded={lihatBaju} aria-controls="panggung-pesan" aria-label="Lihat gambar baju" onClick={() => setLihatBaju(!lihatBaju)} className="pesan-mini">
              <BajuBertitik {...pratinjau} jenis={jenisProduk(kategori)} viewBox="30 30 340 366" className="h-full w-full" />
              <span className="pesan-mini-ikon">{lihatBaju ? <IkonSudutBawah /> : <IkonPerbesar />}</span>
            </button>
          )}
          <p className="min-w-0 flex-1 leading-tight">
            {estimasi ? (
              <>
                <span className="block whitespace-nowrap font-display text-lg font-bold tracking-tight tabular-nums sm:text-2xl xl:text-3xl"><RupiahBergerak nilai={totalPcs > 0 ? estimasi.total : estimasi.hargaSatuan} /></span>
                <span className="mt-0.5 block text-[13px] tabular-nums text-slate-300 sm:text-sm">{totalPcs > 0 ? <>{totalPcs} pcs <span className="whitespace-nowrap">x {formatRupiah(estimasi.hargaSatuan)}</span></> : 'Perkiraan per pcs'}</span>
              </>
            ) : <span className="text-sm text-slate-300">{kategori ? 'Harga produk ini dikonfirmasi admin.' : 'Harga muncul setelah pakaian dipilih.'}</span>}
          </p>
          {lanjut
            ? <Button key={lanjut[1]} variant="accent" size="lg" maju className="pesan-lanjut shrink-0" onClick={() => { setLihatBaju(false); keBagian(lanjut[0]); }}>{lanjut[1]}</Button>
            : <Button key="kirim" type="submit" variant="accent" size="lg" loading={loading} className="pesan-lanjut shrink-0">{ubah ? 'Simpan perubahan' : 'Kirim pesanan'}</Button>}
        </div>
      </PanggungPesan>
    </form>
  );
}

export default OrderForm;
