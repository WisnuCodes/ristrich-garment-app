import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Popover from '@mui/material/Popover';
import NotificationsNoneOutlined from '@mui/icons-material/NotificationsNoneOutlined';
import Hitungan from '../atoms/Hitungan';
import { useAuthStore } from '../../stores/authStore';
import { useKabarStore } from '../../stores/kabarStore';
import { waktuLalu } from '../../utils/formatters';

function Baris({ judul, isi, waktu, dibaca, onClick }) {
  return (
    <li>
      <button type="button" onClick={onClick} className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-slate-50 focus-visible:bg-slate-100 focus-visible:outline-none">
        <span aria-hidden="true" className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dibaca ? 'bg-transparent' : 'bg-amber-500'}`} />
        <span className="min-w-0 flex-1">
          <span className={`block break-words text-sm text-slate-900 ${dibaca ? 'font-medium' : 'font-bold'}`}>
            {!dibaca && <span className="sr-only">Belum dibaca: </span>}{judul}
          </span>
          <span className="mt-0.5 block break-words text-[13px] leading-5 text-slate-600">{isi}</span>
          {waktu && <span className="mt-1 block text-xs text-slate-500 tabular-nums">{waktuLalu(waktu)}</span>}
        </span>
      </button>
    </li>
  );
}

export default function Lonceng() {
  const navigate = useNavigate();
  const [jangkar, setJangkar] = useState(null);
  const admin = useAuthStore((s) => s.user?.role === 'admin');
  const { notifikasi, belumDibaca, chatBelumDibaca, tandaiDibaca, bukaChat } = useKabarStore();
  const jumlah = belumDibaca + chatBelumDibaca;

  const lihatChat = () => {
    setJangkar(null);
    if (admin) navigate('/admin/chat');
    else bukaChat();
  };

  const buka = (n) => {
    setJangkar(null);
    if (!n.dibaca) tandaiDibaca(n.id);
    navigate(n.tautan);
  };

  return (
    <>
      <button
        type="button"
        onClick={(e) => setJangkar(e.currentTarget)}
        aria-haspopup="dialog"
        aria-expanded={Boolean(jangkar)}
        aria-label={jumlah ? `Notifikasi, ${jumlah} belum dibaca` : 'Notifikasi'}
        className="relative grid h-11 w-11 shrink-0 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-950"
      >
        <NotificationsNoneOutlined />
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
            sx: { width: 'min(384px, calc(100vw - 24px))', mt: '6px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 8px 24px rgba(15, 23, 42, 0.12)', '&:focus-visible': { outline: 'none !important' } },
          },
        }}
      >
        <div className="flex min-h-12 items-center justify-between gap-3 border-b border-slate-200 pl-4 pr-2">
          <h2 className="text-sm font-bold text-slate-900">Notifikasi</h2>
          {belumDibaca > 0 && (
            <button type="button" onClick={() => tandaiDibaca()} className="min-h-9 rounded-md px-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-100">
              Tandai semua dibaca
            </button>
          )}
        </div>
        {notifikasi.length === 0 && !chatBelumDibaca ? (
          <p className="px-4 py-8 text-center text-sm text-slate-600">Belum ada notifikasi. Kabar pesanan akan muncul di sini.</p>
        ) : (
          <ul className="max-h-[min(420px,60vh)] divide-y divide-slate-100 overflow-y-auto">
            {chatBelumDibaca > 0 && (
              <Baris judul={`${chatBelumDibaca} pesan chat baru`} isi={admin ? 'Buka chat pelanggan untuk membalas.' : 'Admin membalas chat Anda.'} onClick={lihatChat} />
            )}
            {notifikasi.map((n) => <Baris key={n.id} {...n} onClick={() => buka(n)} />)}
          </ul>
        )}
      </Popover>
    </>
  );
}
