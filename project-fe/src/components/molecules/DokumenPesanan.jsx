import React, { useState } from 'react';
import DownloadIcon from '@mui/icons-material/Download';
import CircularProgress from '@mui/material/CircularProgress';
import { pesananService } from '../../services/pesananService';

const NAMA = { invoice: 'Invoice', 'kuitansi-dp': 'Kuitansi DP', 'kuitansi-lunas': 'Kuitansi pelunasan' };

export default function DokumenPesanan({ order, admin = false }) {
  const [proses, setProses] = useState(null);
  const [gagal, setGagal] = useState(false);
  const daftar = Object.entries(order.dokumen || {});
  if (!daftar.length) return null;

  const unduh = async (jenis) => {
    setProses(jenis);
    setGagal(false);
    try {
      await pesananService.unduhDokumen(order, jenis, { admin });
    } catch {
      setGagal(true);
    } finally {
      setProses(null);
    }
  };

  return (
    <section aria-label="Dokumen pembayaran" className="text-sm">
      <h3 className="font-bold text-slate-900">Dokumen</h3>
      <ul className="mt-2 divide-y divide-slate-200 rounded-lg border border-slate-200">
        {daftar.map(([jenis, nomor]) => (
          <li key={jenis}>
            <button
              type="button"
              disabled={proses !== null}
              aria-busy={proses === jenis}
              onClick={() => unduh(jenis)}
              className="flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left hover:bg-slate-50 disabled:cursor-wait"
            >
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-slate-900">{NAMA[jenis]}</span>
                <span className="block break-all text-xs text-slate-600 tabular-nums">{nomor}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-slate-700">
                {proses === jenis ? <CircularProgress size={16} color="inherit" /> : <DownloadIcon sx={{ fontSize: 18 }} />}
                PDF
              </span>
            </button>
          </li>
        ))}
      </ul>
      {gagal && <p role="alert" className="mt-2 text-rose-800">Dokumen gagal diunduh. Coba lagi.</p>}
    </section>
  );
}
