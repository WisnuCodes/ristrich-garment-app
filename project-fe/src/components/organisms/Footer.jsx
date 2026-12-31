import React from 'react';
import { Link } from 'react-router-dom';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import { ALAMAT_WORKSHOP, EMAIL, TELEPON, waLink } from '../../constants/kontak';

const linkClass =
  'inline-flex items-center min-h-[44px] text-sm text-slate-300 hover:text-white hover:underline decoration-amber-500 decoration-2 underline-offset-4 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-400';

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

export function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="w-10 h-10 rounded-md bg-amber-500 text-slate-950 flex items-center justify-center font-black text-sm"
              >
                RG
              </span>
              <span className="text-lg font-black tracking-tight text-white font-display">
                CV Ristrich Garment
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed mt-4 max-w-md">
              Konveksi seragam kerja, polo bordir, wearpack, dan kaos sablon untuk instansi,
              perusahaan, dan komunitas.
            </p>

            <dl className="mt-8 grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <dt className="text-slate-400">Alamat workshop</dt>
                <dd className="text-slate-200 mt-0.5 leading-relaxed">
                  {ALAMAT_WORKSHOP}
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Jam kerja</dt>
                <dd className="text-slate-200 mt-0.5">Senin sampai Sabtu, 08.00-17.00 WIB</dd>
              </div>
              <div>
                <dt className="text-slate-400">Telepon</dt>
                <dd>
                  <a href={`tel:${TELEPON.replace(/\D/g, '')}`} className={`${linkClass} tabular-nums text-slate-200`}>
                    {TELEPON}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-slate-400">Email</dt>
                <dd>
                  <a href={`mailto:${EMAIL}`} className={`${linkClass} text-slate-200`}>
                    {EMAIL}
                  </a>
                </dd>
              </div>
            </dl>

            <a
              href={waLink('Halo CV Ristrich Garment, saya ingin konsultasi pembuatan seragam')}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 min-h-[48px] px-5 rounded-lg bg-white hover:bg-amber-50 text-slate-950 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
            >
              <WhatsAppIcon aria-hidden="true" sx={{ fontSize: 18, color: '#15803d' }} />
              Chat admin di WhatsApp
            </a>
          </div>

          <nav aria-label="Produk" className="lg:col-span-3 lg:col-start-7">
            <h2 className="text-sm font-bold text-white font-display">Produk</h2>
            <ul className="mt-2">
              {PRODUK.map((label) => (
                <li key={label}>
                  <Link to="/layanan" className={linkClass}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Pelanggan" className="lg:col-span-3">
            <h2 className="text-sm font-bold text-white font-display">Pelanggan</h2>
            <ul className="mt-2">
              {PELANGGAN.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className={linkClass}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-16 flex flex-col sm:flex-row justify-between gap-2 sm:pr-40 text-sm text-slate-400">
          <p className="flex min-h-[44px] flex-wrap items-center gap-x-4">
            © {new Date().getFullYear()} CV Ristrich Garment
            <span className="tabular-nums">NIB 1289000451234</span>
          </p>
          <p className="flex flex-wrap gap-x-6">
            <Link to="/syarat-layanan" className={linkClass}>Syarat layanan</Link>
            <Link to="/kebijakan-privasi" className={linkClass}>Kebijakan privasi</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
