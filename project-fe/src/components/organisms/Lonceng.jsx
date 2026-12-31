import { useState } from 'react';
import Popover from '@mui/material/Popover';
import { IkonCekGanda, IkonLonceng } from '../atoms/ikon';
import Hitungan from '../atoms/Hitungan';
import IsiKabar, { LabelIkon } from '../molecules/IsiKabar';
import { useBukaKabar } from '../../hooks/useBukaKabar';
import { useAuthStore } from '../../stores/authStore';
import { useKabarStore } from '../../stores/kabarStore';

function kelompokHari(waktu) {
  const hari = new Date(waktu).toDateString();
  if (hari === new Date().toDateString()) return 'Hari ini';
  if (hari === new Date(Date.now() - 86400000).toDateString()) return 'Kemarin';
  return 'Sebelumnya';
}

function Kosong({ judul, isi, children }) {
  return (
    <div className="px-6 pb-12 pt-10 text-center">
      <LabelIkon ikon={IkonLonceng} dibaca className="kabar-label-besar mx-auto" />
      <p className="mt-4 text-lg font-bold tracking-tight text-slate-950">{judul}</p>
      <p className="mx-auto mt-1 max-w-64 text-sm leading-6 text-slate-600">{isi}</p>
      {children}
    </div>
  );
}

function Memuat() {
  return (
    <div role="status" className="space-y-5 p-4">
      <span className="sr-only">Memuat notifikasi</span>
      {[0, 1, 2].map((i) => (
        <div key={i} className="flex gap-3">
          <span className="h-11 w-11 rounded-lg bg-slate-200" />
          <span className="flex-1 space-y-2 pt-1"><span className="block h-4 w-2/3 rounded bg-slate-200" /><span className="block h-3.5 rounded bg-slate-100" /></span>
        </div>
      ))}
    </div>
  );
}

export default function Lonceng() {
  const [jangkar, setJangkar] = useState(null);
  const [saring, setSaring] = useState(false);
  const admin = useAuthStore((s) => s.user?.role === 'admin');
  const { notifikasi, gagalMuat, belumDibaca, chatBelumDibaca, tandaiDibaca, muat } = useKabarStore();
  const bukaKabar = useBukaKabar();
  const jumlah = belumDibaca + chatBelumDibaca;
  const tampil = notifikasi?.filter((n) => !saring || !n.dibaca);

  const buka = (kabar) => {
    setJangkar(null);
    bukaKabar(kabar);
  };

  const baris = (kabar, i) => (
    <li key={kabar.id || 'chat'} className="kabar-baris" style={{ '--i': Math.min(i, 7) }}>
      <button type="button" onClick={() => buka(kabar)} className="kabar-tombol"><IsiKabar kabar={kabar} /></button>
    </li>
  );

  return (
    <>
      <button
        type="button"
        onClick={(e) => { setSaring(false); setJangkar(e.currentTarget); }}
        aria-haspopup="dialog"
        aria-expanded={Boolean(jangkar)}
        aria-label={jumlah ? `Notifikasi, ${jumlah} belum dibaca` : 'Notifikasi'}
        className="lonceng relative grid h-11 w-11 shrink-0 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-950 aria-expanded:bg-slate-950 aria-expanded:text-white"
      >
        <span key={jumlah} className={`grid ${jumlah ? 'lonceng-bunyi' : ''}`}><IkonLonceng /></span>
        <Hitungan jumlah={jumlah} className="absolute right-0 top-0.5 ring-2 ring-white" />
      </button>
      <Popover
        className={admin ? 'admin-frame' : ''}
        open={Boolean(jangkar)}
        anchorEl={jangkar}
        onClose={() => setJangkar(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        marginThreshold={12}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-label': 'Notifikasi',
            sx: { display: 'flex', flexDirection: 'column', width: 'min(432px, calc(100vw - 24px))', maxHeight: 'min(640px, calc(100dvh - 96px))', mt: '6px', borderRadius: '16px', border: '1px solid #cbd5e1', boxShadow: '0 12px 32px rgba(15, 23, 42, 0.18)', '&:focus-visible': { outline: 'none !important' } },
          },
        }}
      >
        <div className="shrink-0 border-b border-slate-200 px-4 pt-4">
          <div className="flex min-h-9 items-center justify-between gap-3">
            <h2 className="text-xl font-bold tracking-tight text-slate-950">Notifikasi</h2>
            {belumDibaca > 0 && (
              <button type="button" onClick={() => tandaiDibaca()} className="-mr-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-slate-800 hover:bg-slate-100">
                <IkonCekGanda fontSize="small" /> Tandai dibaca
              </button>
            )}
          </div>
          <div role="group" aria-label="Saring notifikasi" className="flex gap-5">
            {[['Semua', false], ['Belum dibaca', true]].map(([label, nilai]) => (
              <button key={label} type="button" aria-pressed={saring === nilai} onClick={() => setSaring(nilai)} className="kabar-saring">
                {label}{nilai && jumlah > 0 && <span className="ml-1.5 tabular-nums">{jumlah}</span>}
              </button>
            ))}
          </div>
        </div>
        <div key={String(saring)} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {!notifikasi && !gagalMuat && <Memuat />}
          {!notifikasi && gagalMuat && (
            <Kosong judul="Notifikasi gagal dimuat" isi="Periksa koneksi internet Anda.">
              <button type="button" onClick={muat} className="tombol tombol-secondary tombol-md mt-4">Coba lagi</button>
            </Kosong>
          )}
          {tampil?.length === 0 && !chatBelumDibaca && (saring
            ? <Kosong judul="Semua sudah dibaca" isi="Kabar baru akan muncul di sini." />
            : <Kosong judul="Belum ada notifikasi" isi={admin ? 'Pesanan, klaim garansi, ulasan, dan stok menipis akan muncul di sini.' : 'Kabar pesanan Anda akan muncul di sini.'} />)}
          {chatBelumDibaca > 0 && <ul className="p-2 pb-0">{baris({ chat: chatBelumDibaca }, 0)}</ul>}
          {tampil && ['Hari ini', 'Kemarin', 'Sebelumnya'].map((hari) => {
            const isi = tampil.filter((n) => kelompokHari(n.waktu) === hari);
            return isi.length > 0 && (
              <section key={hari} aria-label={hari} className="p-2">
                <h3 className="px-2 pb-1 pt-2 text-sm font-semibold text-slate-600">{hari}</h3>
                <ul>{isi.map((n) => baris(n, tampil.indexOf(n)))}</ul>
              </section>
            );
          })}
        </div>
      </Popover>
    </>
  );
}
