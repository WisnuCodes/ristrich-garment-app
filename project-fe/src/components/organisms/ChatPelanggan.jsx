import { useEffect, useRef } from 'react';
import ChatBubbleOutlineOutlined from '@mui/icons-material/ChatBubbleOutlineOutlined';
import Close from '@mui/icons-material/Close';
import Hitungan from '../atoms/Hitungan';
import RuangChat from './RuangChat';
import { useAuthStore } from '../../stores/authStore';
import { useKabarStore } from '../../stores/kabarStore';

const PEMBUKA = [
  ['Progres pesanan', 'Halo Admin, saya ingin menanyakan progres pesanan '],
  ['Ukuran dan bahan', 'Halo Admin, saya ingin tanya soal ukuran dan bahan untuk '],
  ['Pembayaran', 'Halo Admin, saya ingin menanyakan pembayaran pesanan '],
];

function Pembuka() {
  const tulisDraf = useKabarStore((s) => s.tulisDraf);
  return (
    <div className="py-4 text-sm">
      <p className="font-bold text-slate-900">Ada yang bisa kami bantu?</p>
      <p className="mt-1 leading-6 text-slate-600">Pilih topik untuk mulai menulis, atau ketik langsung. Foto juga bisa dilampirkan.</p>
      <ul className="mt-3 divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        {PEMBUKA.map(([label, isi]) => (
          <li key={label}>
            <button
              type="button"
              onClick={() => {
                tulisDraf('/chat', isi);
                document.querySelector('#chat-pelanggan textarea')?.focus();
              }}
              className="min-h-11 w-full px-3 text-left font-semibold text-slate-900 hover:bg-slate-50"
            >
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

  if (!pelanggan) return null;

  if (!chatTerbuka) {
    return (
      <button
        ref={pembuka}
        type="button"
        onClick={() => bukaChat()}
        aria-label={chatBelumDibaca ? `Chat admin, ${chatBelumDibaca} pesan belum dibaca` : 'Chat admin'}
        className="fixed bottom-4 right-4 z-30 inline-flex h-12 min-w-12 items-center justify-center gap-2 rounded-lg border border-slate-700 bg-slate-950 px-3 text-sm font-semibold text-white hover:bg-slate-800 sm:bottom-6 sm:right-6 sm:px-4"
      >
        <ChatBubbleOutlineOutlined fontSize="small" className="text-amber-400" />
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
      onKeyDown={(e) => e.key === 'Escape' && tutupChat()}
      className="fixed inset-0 z-50 flex flex-col overflow-hidden bg-white sm:inset-auto sm:bottom-6 sm:right-6 sm:h-[min(600px,calc(100dvh-48px))] sm:w-[384px] sm:rounded-2xl sm:border sm:border-slate-300 sm:shadow-[0_12px_32px_rgba(15,23,42,0.18)]"
    >
      <header className="flex shrink-0 items-center gap-3 bg-slate-950 py-3 pl-4 pr-2 text-white">
        <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-amber-500 text-sm font-black tracking-tighter text-slate-950">RG</span>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-bold">Admin Ristrich Garment</h2>
          <p className="text-xs leading-5 text-slate-300">Dibalas Senin sampai Sabtu, 08.00-17.00 WIB</p>
        </div>
        <button type="button" onClick={tutupChat} aria-label="Tutup chat" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg hover:bg-slate-800">
          <Close />
        </button>
      </header>
      <RuangChat alamat="/chat" fokus kosong={<Pembuka />} />
    </section>
  );
}
