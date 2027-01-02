import { Link } from 'react-router-dom';
import { IkonJam, IkonLokasi, IkonSurat, IkonTelepon, IkonWhatsApp } from '../atoms/ikon';
import LabelJahit from '../molecules/LabelJahit';
import Tenunan from '../molecules/Tenunan';
import { ALAMAT_WORKSHOP, EMAIL, TELEPON, waLink } from '../../constants/kontak';

const PRODUK = [
  'Kemeja PDH & PDL instansi',
  'Polo shirt bordir',
  'Wearpack & rompi safety',
  'Jaket, parka & hoodie',
  'Kaos sablon',
  'Jersey sublimasi',
];

const PELANGGAN = [
  { to: '/pesan', label: 'Form pemesanan' },
  { to: '/lacak', label: 'Lacak resi' },
  { to: '/riwayat', label: 'Pesanan saya' },
  { to: '/portofolio', label: 'Portofolio' },
  { to: '/ulasan', label: 'Ulasan pelanggan' },
  { to: '/profil', label: 'Tentang kami' },
];

const KONTAK = [
  { Ikon: IkonLokasi, nama: 'Alamat workshop', isi: ALAMAT_WORKSHOP },
  { Ikon: IkonJam, nama: 'Jam kerja', isi: 'Senin sampai Sabtu, 08.00\u2060–\u206017.00 WIB' },
  { Ikon: IkonTelepon, nama: 'Telepon', isi: TELEPON, ke: `tel:${TELEPON.replace(/\D/g, '')}` },
  { Ikon: IkonSurat, nama: 'Email', isi: EMAIL, ke: `mailto:${EMAIL}` },
];

const Tautan = ({ to, children }) => <Link to={to} className="kaki-tautan"><span>{children}</span></Link>;

export function Footer() {
  return (
    <footer className="kaki mt-24">
      <Tenunan anyaman="drill" warna="#0f172a" className="kaki-kain" />
      <div aria-hidden="true" className="kaki-jahitan" />
      <div className="relative mx-auto max-w-7xl px-4 pb-6 pt-16 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid gap-x-12 gap-y-12 lg:grid-cols-12">
          <div className="items-center gap-x-6 sm:grid sm:grid-cols-2 lg:col-span-4 lg:block xl:col-span-5">
            <LabelJahit judul="Ristrich Garment" baris="Konveksi seragam di Cimahi" logo />
            <div>
              <p className="mt-8 max-w-sm text-base leading-relaxed text-slate-200 sm:mt-0 lg:mt-8">
                Seragam kerja, polo bordir, wearpack, dan kaos sablon untuk instansi, perusahaan, dan komunitas.
              </p>
              <a
                href={waLink('Halo CV Ristrich Garment, saya ingin konsultasi pembuatan seragam')}
                target="_blank"
                rel="noopener noreferrer"
                className="tombol tombol-terang tombol-lg mt-6 gap-2"
              >
                <IkonWhatsApp aria-hidden="true" sx={{ fontSize: 20, color: '#15803d' }} />
                Chat admin di WhatsApp
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-10 lg:col-span-8 xl:col-span-7 lg:grid-cols-[1.15fr_0.9fr_1.25fr] lg:gap-x-8">
            <nav aria-labelledby="kaki-produk">
              <h2 id="kaki-produk" className="kaki-judul">Produk</h2>
              <ul>{PRODUK.map((label) => <li key={label}><Tautan to="/layanan">{label}</Tautan></li>)}</ul>
            </nav>
            <nav aria-labelledby="kaki-pelanggan">
              <h2 id="kaki-pelanggan" className="kaki-judul">Pelanggan</h2>
              <ul>{PELANGGAN.map(({ to, label }) => <li key={to}><Tautan to={to}>{label}</Tautan></li>)}</ul>
            </nav>
            <section aria-labelledby="kaki-workshop" className="col-span-2 lg:col-span-1">
              <h2 id="kaki-workshop" className="kaki-judul">Workshop</h2>
              <ul className="grid sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-1">
                {KONTAK.map(({ Ikon, nama, isi, ke }) => (
                  <li key={nama} className="flex min-h-11 items-start gap-3 py-2 text-base leading-7 text-slate-200">
                    <Ikon aria-hidden="true" sx={{ fontSize: 20, mt: '4px', color: '#f59e0b' }} />
                    <span className="sr-only">{nama}: </span>
                    {ke ? <a href={ke} className="kaki-tautan -my-2"><span>{isi}</span></a> : isi}
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        <div className="kaki-dasar">
          <p className="flex flex-wrap gap-x-5 gap-y-1 py-2">
            <span>© {new Date().getFullYear()} CV Ristrich Garment</span>
            <span className="tabular-nums">NIB 1289000451234</span>
          </p>
          <p className="flex flex-wrap gap-x-6">
            <Tautan to="/syarat-layanan">Syarat layanan</Tautan>
            <Tautan to="/kebijakan-privasi">Kebijakan privasi</Tautan>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
