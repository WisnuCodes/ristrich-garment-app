import React from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '../components/templates/MainLayout';
import { ALAMAT_WORKSHOP, EMAIL, TELEPON } from '../constants/kontak';

const DIPERBARUI = '31 Desember 2026';

const SYARAT = [
  ['Akun', [
    'Isi nama, email, dan nomor WhatsApp yang benar karena kami memakainya untuk mengonfirmasi pesanan.',
    'Jaga kerahasiaan kata sandi. Beri tahu kami jika akun Anda dipakai orang lain.',
  ]],
  ['Pesanan dan harga', [
    'Setiap produk punya jumlah minimal order yang tertulis di halaman produk dan formulir pesanan.',
    'Harga dihitung dari tarif di situs saat pesanan dikirim dan belum termasuk ongkos kirim. Kalau Anda memakai bahan di luar daftar, totalnya ditetapkan admin. Kalau isi desain berbeda dari pilihan di formulir, admin menghubungi Anda sebelum produksi.',
    'Nomor pesanan yang terbit setelah formulir dikirim adalah bukti pesanan masuk, bukan persetujuan produksi. Produksi dimulai setelah admin menerima pesanan.',
  ]],
  ['Mengubah dan membatalkan', [
    'Selama admin belum mengonfirmasi, Anda bisa mengubah rincian atau membatalkan pesanan sendiri dari Pesanan Saya. Alasan pembatalan wajib diisi.',
    'Setelah dikonfirmasi, dibayar, atau diberi harga oleh admin, perubahan rincian harus disetujui admin.',
    'Pembatalan setelah DP atau pelunasan dibayar diselesaikan bersama admin dengan memperhitungkan bahan dan pekerjaan yang sudah berjalan.',
    'Kami dapat menolak pesanan yang tidak bisa dikerjakan, dan alasannya kami tulis di pesanan Anda.',
  ]],
  ['Pembayaran', [
    'Setelah memesan, Anda bisa membayar DP 50% atau langsung lunas. Sisa DP dibayar paling lambat sebelum pakaian dikirim atau diambil.',
    'Bayar lewat tombol bayar di detail pesanan, atau ke rekening yang tertulis di invoice atau disampaikan admin lewat kontak resmi di halaman ini.',
  ]],
  ['Desain', [
    'Anda memastikan logo, gambar, dan tulisan pada desain boleh dipakai. Tanggung jawab atas izin pemakaiannya ada pada Anda.',
    'Warna di layar bisa sedikit berbeda dari warna kain. Mintalah contoh kain jika warnanya harus persis.',
  ]],
  ['Waktu pengerjaan dan pengiriman', [
    'Lama pengerjaan dihitung dalam hari kerja, Senin sampai Sabtu, sejak pesanan diterima admin. Jika target mundur, alasannya tertulis di halaman lacak.',
    'Pakaian bisa diambil di workshop atau dikirim lewat ekspedisi. Setelah paket diserahkan, waktu tiba mengikuti ekspedisi.',
  ]],
  ['Garansi', [
    'Garansi berlaku untuk cacat jahitan, jahitan lepas, dan selisih ukuran di luar toleransi yang disepakati.',
    'Ajukan dari detail pesanan yang sudah selesai dengan melampirkan foto atau video. Admin memeriksa bukti sebelum memutuskan perbaikan atau penggantian.',
  ]],
  ['Chat dan ulasan', [
    'Gunakan bahasa yang sopan dan jangan mengirim kata sandi atau data kartu lewat chat.',
    'Ulasan ditulis dari pesanan yang sudah selesai. Kami dapat menyembunyikan ulasan yang memuat data pribadi atau kata kasar.',
  ]],
];

const PRIVASI = [
  ['Data yang kami simpan', [
    'Akun: nama, email, nomor WhatsApp, dan kata sandi yang sudah diacak sehingga tidak bisa kami baca.',
    'Pesanan: jenis pakaian, bahan, ukuran, catatan, berkas desain, serta nama, telepon, dan alamat penerima.',
    'Catatan pembayaran dan pengiriman, isi chat beserta fotonya, bukti garansi, dan ulasan.',
  ]],
  ['Untuk apa data dipakai', [
    'Mengerjakan pesanan, menghubungi Anda, mengirim paket, menerbitkan invoice dan kuitansi, serta menangani garansi.',
    'Mengirim kabar status pesanan lewat email dan lonceng di situs. Data Anda tidak kami jual dan tidak dipakai untuk iklan.',
  ]],
  ['Siapa yang bisa melihat', [
    'Admin workshop melihat data pesanan, chat, dan kontak Anda. Berkas desain hanya bisa dibuka oleh Anda dan admin.',
    'Halaman lacak bisa dibuka siapa saja yang memiliki nomor pesanan. Isinya nama depan dan inisial, jenis pakaian, bahan, warna, jumlah per ukuran, tahap produksi, dan nomor resi ekspedisi setelah paket dikirim. Telepon, email, alamat, dan harga tidak tampil.',
    'Ulasan tampil untuk umum dengan nama yang Anda tulis sendiri di formulir ulasan.',
    'Nama, telepon, dan alamat penerima kami berikan ke ekspedisi supaya paket bisa diantar.',
  ]],
  ['Layanan pihak lain', [
    'Situs memuat huruf dari Google Fonts dan sebagian foto contoh dari Unsplash, jadi alamat IP Anda terlihat oleh keduanya.',
    'Pembayaran online diproses Midtrans. Kami mengirim nama, email, nomor telepon, nomor pesanan, dan nominalnya ke Midtrans. Data kartu Anda diisi di halaman Midtrans dan tidak kami terima.',
    'Tautan WhatsApp dan cekresi.com membuka situs lain yang memiliki kebijakannya sendiri.',
  ]],
  ['Penyimpanan di perangkat Anda', [
    'Browser menyimpan tanda masuk dan profil singkat supaya Anda tidak perlu masuk berulang kali. Data ini dihapus saat Anda keluar.',
    'Isian pesanan yang belum dikirim, termasuk berkas desain dan alamat penerima, disimpan di browser Anda supaya tidak hilang kalau halaman tertutup. Isian ini tidak terkirim ke kami sebelum Anda menekan Kirim pesanan. Isian dihapus setelah pesanan terkirim atau saat Anda keluar, dan tidak dipakai lagi setelah 30 hari.',
  ]],
  ['Pilihan Anda', [
    'Profil, kata sandi, dan alamat bisa diubah di Akun Saya.',
    'Anda bisa meminta salinan atau penghapusan data lewat kontak di bawah. Catatan pesanan dan pembayaran dapat tetap kami simpan untuk pembukuan usaha.',
  ]],
];

const idBagian = (judul) => judul.toLowerCase().replace(/ /g, '-');

function Dokumen({ judul, pembuka, bagian, lain }) {
  return (
    <MainLayout>
      <article className="grid gap-x-14 gap-y-10 pb-8 pt-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <header className="max-w-2xl lg:col-start-2">
          <h1 className="font-display text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">{judul}</h1>
          <p className="mt-3 leading-relaxed text-slate-600">{pembuka}</p>
          <p className="mt-2 text-sm text-slate-600">Diperbarui {DIPERBARUI}</p>
        </header>

        <nav aria-label="Isi halaman" className="self-start lg:sticky lg:top-24 lg:col-start-1 lg:row-span-2 lg:row-start-1">
          <h2 className="text-sm font-bold text-slate-900">Isi halaman</h2>
          <ol className="mt-1 text-sm text-slate-600">
            {bagian.map(([j]) => (
              <li key={j}>
                <a href={`#${idBagian(j)}`} className="flex min-h-11 items-center underline-offset-4 hover:text-slate-950 hover:underline lg:min-h-9">{j}</a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="max-w-2xl lg:col-start-2">
          {bagian.map(([j, isi]) => (
            <section key={j} id={idBagian(j)} className="scroll-mt-24 border-t border-slate-200 py-7">
              <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">{j}</h2>
              <ul className="mt-3 list-disc space-y-2.5 pl-5 leading-relaxed text-slate-700 marker:text-slate-400">
                {isi.map((kalimat) => <li key={kalimat}>{kalimat}</li>)}
              </ul>
            </section>
          ))}
          <section className="border-t border-slate-200 pt-7 leading-relaxed text-slate-700">
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">Hubungi kami</h2>
            <p className="mt-3">
              CV Ristrich Garment, {ALAMAT_WORKSHOP}. Telepon {TELEPON}, email{' '}
              <a href={`mailto:${EMAIL}`} className="font-semibold text-slate-900 underline underline-offset-4">{EMAIL}</a>.
            </p>
            <p className="mt-3">
              Baca juga <Link to={lain[0]} className="font-semibold text-slate-900 underline underline-offset-4">{lain[1]}</Link>.
            </p>
          </section>
        </div>
      </article>
    </MainLayout>
  );
}

export function SyaratPage() {
  return (
    <Dokumen
      judul="Syarat layanan"
      pembuka="Ketentuan memesan pakaian di CV Ristrich Garment lewat situs ini. Dengan mengirim pesanan, Anda menyetujuinya."
      bagian={SYARAT}
      lain={['/kebijakan-privasi', 'Kebijakan privasi']}
    />
  );
}

export function PrivasiPage() {
  return (
    <Dokumen
      judul="Kebijakan privasi"
      pembuka="Data apa yang kami simpan saat Anda memakai situs ini, untuk apa, dan siapa yang bisa melihatnya."
      bagian={PRIVASI}
      lain={['/syarat-layanan', 'Syarat layanan']}
    />
  );
}
