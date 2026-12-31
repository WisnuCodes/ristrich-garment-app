import { useEffect, useRef } from 'react';
import { IkonChat, IkonMeteran, IkonNota, IkonPaket, IkonTutup } from '../atoms/ikon';
import Hitungan from '../atoms/Hitungan';
import Inisial from '../atoms/Inisial';
import RuangChat, { SedangMengetik } from './RuangChat';
import { useAuthStore } from '../../stores/authStore';
import { useKabarStore } from '../../stores/kabarStore';
import { pindahkan } from '../../utils/perpindahan';

const PEMBUKA = [
  [IkonPaket, 'Progres pesanan', 'Halo Admin, saya ingin menanyakan progres pesanan '],
  [IkonMeteran, 'Ukuran dan bahan', 'Halo Admin, saya ingin tanya soal ukuran dan bahan untuk '],
  [IkonNota, 'Pembayaran', 'Halo Admin, saya ingin menanyakan pembayaran pesanan '],
];

/** Jam kerja workshop: Senin sampai Sabtu, 08.00-17.00 WIB. */
function sedangBuka() {
  const wib = new Date(Date.now() + 7 * 3600000);
  return wib.getUTCDay() > 0 && wib.getUTCHours() >= 8 && wib.getUTCHours() < 17;
}

function Pembuka() {
  const tulisDraf = useKabarStore((s) => s.tulisDraf);
  return (
    <div className="text-sm">
      <p className="font-display text-2xl font-bold leading-tight tracking-tight text-slate-950">Ada yang bisa kami bantu?</p>
      <p className="mt-1 leading-6 text-slate-600">Pilih topik untuk mulai menulis, atau ketik langsung. Foto juga bisa dilampirkan.</p>
      <ul className="mt-5 grid gap-2">
        {PEMBUKA.map(([Ikon, label, isi], i) => (
          <li key={label} className="chat-topik" style={{ '--i': i }}>
            <button
              type="button"
              onClick={() => {
                tulisDraf('/chat', isi);
                document.querySelector('#chat-pelanggan textarea')?.focus();
              }}
              className="flex min-h-14 w-full items-center gap-3 rounded-xl border border-slate-300 bg-white px-4 text-left text-base font-semibold text-slate-950 hover:border-slate-950"
            >
              <Ikon aria-hidden="true" />
              {label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function ChatPelanggan() {
  const pelanggan = useAuthStore((s) => s.user?.role === 'pelanggan');
  const { chatTerbuka, chatBelumDibaca, bukaChat, tutupChat } = useKabarStore();
  const pembuka = useRef(null);
  const pernahBuka = useRef(false);

  useEffect(() => {
    if (chatTerbuka) pernahBuka.current = true;
    else if (pernahBuka.current) pembuka.current?.focus();
  }, [chatTerbuka]);

  const tutup = () => pindahkan('chat-admin', '#chat-pelanggan', '#tombol-chat', tutupChat);

  if (!pelanggan) return null;

  if (!chatTerbuka) {
    return (
      <button
        ref={pembuka}
        id="tombol-chat"
        type="button"
        onClick={() => pindahkan('chat-admin', '#tombol-chat', '#chat-pelanggan', () => bukaChat())}
        aria-label={chatBelumDibaca ? `Chat admin, ${chatBelumDibaca} pesan belum dibaca` : 'Chat admin'}
        className="fixed bottom-4 right-4 z-30 inline-flex h-12 min-w-12 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-white hover:bg-slate-800 sm:bottom-6 sm:right-6 sm:px-4"
      >
        <IkonChat fontSize="small" className="text-amber-400" />
        <span className="hidden sm:inline">Chat admin</span>
        <Hitungan jumlah={chatBelumDibaca} className="absolute -right-2 -top-2 ring-2 ring-white" />
      </button>
    );
  }

  return (
    <section
      id="chat-pelanggan"
      role="dialog"
      aria-label="Chat dengan admin"
      onKeyDown={(e) => e.key === 'Escape' && tutup()}
      className="chat-panel fixed inset-0 z-50 flex flex-col overflow-hidden bg-white sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(660px,calc(100dvh-48px))] sm:w-[416px] sm:rounded-2xl sm:border sm:border-slate-300 sm:shadow-[0_12px_32px_rgba(15,23,42,0.18)]"
    >
      <header className="chat-kepala flex shrink-0 items-center gap-3 bg-slate-950 pb-4 pl-4 pr-2 pt-3 text-white">
        <Inisial className="!bg-amber-500 !text-slate-950" />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-base font-bold tracking-tight">Admin Ristrich Garment</h2>
          <p className="text-[13px] leading-5 text-slate-300"><SedangMengetik lainnya={sedangBuka() ? 'Jam kerja sampai 17.00 WIB' : 'Dibalas Senin-Sabtu, 08.00-17.00 WIB'} /></p>
        </div>
        <button type="button" onClick={tutup} aria-label="Tutup chat" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg hover:bg-slate-800">
          <IkonTutup />
        </button>
      </header>
      <RuangChat alamat="/chat" fokus kosong={<Pembuka />} />
    </section>
  );
}
