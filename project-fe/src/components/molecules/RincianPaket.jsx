import { useState } from 'react';
import { waLink } from '../../constants/kontak';
import { cekResiLink } from '../../utils/formatters';

const tautan = 'inline-flex items-center min-h-11 font-semibold text-slate-900 underline decoration-slate-400 underline-offset-4 hover:decoration-slate-900 rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600';

export function RincianPaket({ order }) {
  const [salin, setSalin] = useState('');
  const { kode_resi, ekspedisi, nomor_resi_ekspedisi: resi, diterima_tanggal: diterima } = order;
  const kurirWorkshop = ekspedisi === 'Kurir workshop';

  const salinResi = async () => {
    try {
      await navigator.clipboard.writeText(resi);
      setSalin(resi);
    } catch {
      setSalin('gagal');
    }
  };

  return (
    <div className="paket mt-6 rounded-xl bg-slate-100 p-5 text-base text-slate-700 lg:p-7">
      <div className="min-w-0">
        <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-[auto_1fr]">
          <div>
            <dt>Dikirim lewat</dt>
            <dd className="mt-1 sm:flex sm:items-center sm:min-h-11 text-lg font-bold text-slate-950 break-words">{ekspedisi}</dd>
          </div>
          {!kurirWorkshop && (
            <div className="min-w-0">
              <dt>Nomor resi ekspedisi</dt>
              <dd className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2 sm:min-h-11">
                <span className={`min-w-0 text-lg font-bold break-all ${resi ? 'text-slate-950 tabular-nums select-all' : 'text-slate-600'}`}>
                  {resi || 'Belum dicatat admin'}
                </span>
                {resi && (
                  <button
                    type="button"
                    onClick={salinResi}
                    className="min-h-11 rounded-lg border border-slate-500 bg-white px-4 font-semibold text-slate-900 hover:bg-slate-50 active:bg-slate-200 cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
                  >
                    {salin === resi ? 'Tersalin' : 'Salin resi'}
                  </button>
                )}
              </dd>
            </div>
          )}
        </dl>
        <p role="status" className={salin === 'gagal' ? 'mt-2' : 'sr-only'}>
          {salin === 'gagal' ? 'Gagal menyalin. Tekan lama nomor resi untuk menyalinnya.' : salin === resi && resi ? 'Nomor resi tersalin' : ''}
        </p>

      </div>

      <div className="min-w-0">
        <p className="max-w-prose leading-relaxed">
          {kurirWorkshop
            ? 'Paket diantar langsung oleh kurir workshop, jadi tidak ada nomor resi ekspedisi.'
            : resi
            ? `Pakai nomor resi ini untuk melihat posisi paket. Nomor ${kode_resi} hanya berlaku di halaman ini, tidak bisa dipakai di situs ekspedisi.${diterima ? '' : ' Kalau datanya belum muncul, coba lagi beberapa jam setelah paket dikirim.'}`
            : 'Nomor resi akan tampil di sini setelah admin mencatatnya. Tanyakan ke admin kalau Anda membutuhkannya sekarang.'}
        </p>

        <div className="mt-2 flex flex-wrap gap-x-6">
          {resi && !kurirWorkshop && (
            <a className={tautan} href={cekResiLink(resi)} target="_blank" rel="noopener noreferrer">Lihat posisi paket di cekresi.com</a>
          )}
          <a
            className={tautan}
            href={waLink(`Halo CV Ristrich Garment, saya ingin menanyakan pengiriman pesanan ${kode_resi}${resi ? ` dengan resi ${ekspedisi} ${resi}` : ''}.`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            {diterima ? 'Paket belum sampai? Hubungi admin' : 'Tanya admin soal paket ini'}
          </a>
        </div>
      </div>
    </div>
  );
}
