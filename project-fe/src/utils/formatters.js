/**
 * Helper pemformat angka, tanggal, dan status untuk CV Ristrich Garment
 */

export function formatNumber(num) {
  if (num === null || num === undefined) return '0';
  return new Intl.NumberFormat('id-ID').format(num);
}

export function formatDateIndo(dateString) {
  if (!dateString) return '-';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return dateString;
  }
}

const TANGGAL_SAJA = /^\d{4}-\d{2}-\d{2}$/;

export function formatTanggal(value, options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) {
  if (!value) return '';
  // Tanpa jam, Date membaca tanggal sebagai UTC dan bisa bergeser satu hari.
  const date = new Date(TANGGAL_SAJA.test(value) ? `${value}T00:00:00` : value);
  return isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('id-ID', options).format(date);
}

const RELATIF = new Intl.RelativeTimeFormat('id-ID', { numeric: 'auto' });

/** "5 menit yang lalu", lalu tanggal biasa setelah seminggu. */
export function waktuLalu(value) {
  const menit = Math.round((new Date(value) - Date.now()) / 60000);
  if (menit > -1) return 'Baru saja';
  if (menit > -60) return RELATIF.format(menit, 'minute');
  if (menit > -1440) return RELATIF.format(Math.round(menit / 60), 'hour');
  if (menit > -10080) return RELATIF.format(Math.round(menit / 1440), 'day');
  return formatTanggal(value, { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Keterangan waktu selesai yang sama untuk halaman sukses, lacak, dan riwayat. */
export function keteranganSelesai(order) {
  if (!order || order.status_pemesanan === 'Dibatalkan') return null;
  if (order.status_pemesanan === PENDING_ORDER) {
    return order.estimasi_hari
      ? { label: 'Perkiraan pengerjaan', nilai: `Sekitar ${order.estimasi_hari} hari kerja setelah disetujui admin` }
      : null;
  }
  if (order.status_pemesanan === 'Selesai') {
    const tanggal = order.timeline?.find((t) => t.label === 'Selesai')?.tanggal;
    return { label: 'Selesai pada', nilai: formatTanggal(tanggal) || 'Tanggal belum dicatat' };
  }
  return {
    label: 'Perkiraan selesai',
    nilai: formatTanggal(order.target_selesai) || 'Belum ditetapkan admin',
    catatan: order.alasan_target && `Jadwal mundur: ${order.alasan_target}`,
  };
}

export function keteranganPengiriman(order) {
  if (!order?.metode_pengiriman) return 'Belum dicatat';
  const siap = order.status_pemesanan === 'Selesai';
  if (order.metode_pengiriman === 'ambil') {
    if (siap && order.diterima_tanggal) return `Sudah diambil, ${formatTanggal(order.diterima_tanggal)}`;
    return siap ? 'Siap diambil di workshop' : 'Ambil di workshop';
  }
  if (siap && order.diterima_tanggal) return `Sudah diterima, ${formatTanggal(order.diterima_tanggal)}`;
  if (siap && order.dikirim_tanggal) return `Dikirim lewat ${order.ekspedisi}, ${formatTanggal(order.dikirim_tanggal)}`;
  return siap ? 'Siap dikirim ke alamat penerima' : 'Dikirim ke alamat penerima, belum berangkat';
}

export const cekResiLink = (resi) => `https://cekresi.com/?noresi=${encodeURIComponent(resi)}`;

/** Urutan pengiriman setelah produksi selesai, untuk halaman lacak. */
export function tahapPengiriman(order) {
  if (!order?.metode_pengiriman || order.status_pemesanan === 'Dibatalkan') return [];
  const siap = order.status_pemesanan === 'Selesai';
  const ambil = order.metode_pengiriman === 'ambil';
  const selesai = order.timeline?.find((t) => t.label === 'Selesai')?.tanggal;
  return [
    { label: ambil ? 'Siap diambil' : 'Siap dikirim', sudah: siap, tanggal: selesai, catatan: ambil ? 'Pesanan bisa diambil di workshop.' : 'Produksi selesai, paket disiapkan di workshop.' },
    !ambil && {
      label: order.ekspedisi ? `Dikirim lewat ${order.ekspedisi}` : 'Dalam pengiriman',
      sudah: siap && Boolean(order.dikirim_tanggal),
      tanggal: order.dikirim_tanggal,
      catatan: 'Paket keluar dari workshop menuju alamat penerima.',
    },
    { label: ambil ? 'Sudah diambil' : 'Sudah diterima', sudah: siap && Boolean(order.diterima_tanggal), tanggal: order.diterima_tanggal, catatan: ambil ? 'Pesanan sudah di tangan pemesan.' : 'Paket sampai di alamat penerima.' },
  ].filter(Boolean);
}

export function calculateTotalPcs(sizes) {
  if (!sizes || typeof sizes !== 'object') return 0;
  return ['S', 'M', 'L', 'XL', 'XXL', '3XL'].reduce((sum, size) => sum + (parseInt(sizes[size], 10) || 0), 0);
}

const URUTAN_UKURAN = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'];

/** `[ukuran, jumlah]` yang dipesan, dari ukuran terkecil. */
export function daftarUkuran(rincian) {
  return Object.entries(rincian || {})
    .map(([ukuran, jumlah]) => [ukuran, Number(jumlah)])
    .filter(([, jumlah]) => jumlah > 0)
    .sort(([a], [b]) => (URUTAN_UKURAN.indexOf(a) + 1 || 99) - (URUTAN_UKURAN.indexOf(b) + 1 || 99));
}

export const PENDING_ORDER = 'Menunggu Konfirmasi Admin';

const TEMA_STATUS = {
  [PENDING_ORDER]: { variant: 'warning', dot: 'bg-amber-500' },
  'Pesanan Diterima': { variant: 'primary', dot: 'bg-slate-300', tahap: 1 },
  'Antrean Produksi': { variant: 'primary', dot: 'bg-slate-400', tahap: 2 },
  'Sedang Dipotong & Dijahit': { variant: 'primary', dot: 'bg-slate-500', tahap: 3, label: 'Potong & Jahit' },
  'QC & Finishing': { variant: 'primary', dot: 'bg-slate-700', tahap: 4 },
  Selesai: { variant: 'success', dot: 'bg-slate-950' },
  Dibatalkan: { variant: 'danger', dot: 'bg-rose-800' },
};

/** `variant` untuk label status. `dot` untuk grafik dashboard, makin tua makin dekat ke selesai. */
export function getStatusTheme(status) {
  return { label: status || 'Belum ada status', ...(TEMA_STATUS[status] || { variant: 'default', dot: 'bg-slate-200' }) };
}

/** Pesan pertama tiap kolom dari respons gagal, atau `umum` bila bukan soal isian. */
export function bacaGalat(err) {
  const res = err.response;
  if (!res) return { umum: 'Tidak dapat terhubung ke server. Periksa koneksi, lalu coba lagi.' };
  if (res.status === 429) return { umum: 'Terlalu banyak percobaan. Tunggu satu menit, lalu coba lagi.' };
  const kolom = Object.entries(res.data?.errors || {}).map(([nama, pesan]) => [nama, pesan[0]]);
  return kolom.length ? Object.fromEntries(kolom) : { umum: res.data?.message || 'Terjadi kesalahan. Coba lagi.' };
}

/** Tanggal hari ini di workshop, berbentuk YYYY-MM-DD. */
export const hariJakarta = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(new Date());

/** 'YYYY-MM' menjadi nama bulan, misalnya 'Januari 2026' atau 'Jan'. */
export function namaBulan(bulan, bentuk = 'long') {
  return formatTanggal(`${bulan}-01`, { month: bentuk, ...(bentuk === 'long' && { year: 'numeric' }) });
}

/** Jumlah hari dari `dari` ke `ke`, keduanya YYYY-MM-DD. Negatif bila `ke` sudah lewat. */
export const selisihHari = (dari, ke) => Math.round((Date.parse(ke) - Date.parse(dari)) / 86400000);
