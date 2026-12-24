import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ArrowBack from '@mui/icons-material/ArrowBack';
import ForumOutlined from '@mui/icons-material/ForumOutlined';
import AdminLayout from '../../components/templates/AdminLayout';
import AdminButton from '../../components/atoms/AdminButton';
import Hitungan from '../../components/atoms/Hitungan';
import Inisial from '../../components/atoms/Inisial';
import RuangChat, { SedangMengetik } from '../../components/organisms/RuangChat';
import api from '../../services/api';
import { useKabarStore } from '../../stores/kabarStore';
import { waktuLalu } from '../../utils/formatters';

function Percakapan({ item, aktif }) {
  return (
    <li>
      <Link
        to={`/admin/chat?pelanggan=${item.id}`}
        aria-current={aktif ? 'true' : undefined}
        className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50 aria-[current=true]:bg-slate-100"
      >
        <Inisial nama={item.nama} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className={`truncate text-sm text-slate-900 ${item.belum_dibaca ? 'font-bold' : 'font-semibold'}`}>{item.nama}</span>
            <span className="shrink-0 text-xs text-slate-600">{waktuLalu(item.waktu)}</span>
          </span>
          <span className="mt-0.5 flex min-h-5 items-center gap-2">
            <span className={`min-w-0 flex-1 truncate text-[13px] ${item.belum_dibaca ? 'font-semibold text-slate-900' : 'text-slate-600'}`}>
              {item.dari_admin && 'Admin: '}{item.isi || 'Mengirim foto'}
            </span>
            <Hitungan jumlah={item.belum_dibaca} className="shrink-0" />
          </span>
        </span>
        {item.belum_dibaca > 0 && <span className="sr-only">{item.belum_dibaca} pesan belum dibaca</span>}
      </Link>
    </li>
  );
}

function KepalaRuang({ id, nama }) {
  const [pelanggan, setPelanggan] = useState(null);

  useEffect(() => {
    let aktif = true;
    setPelanggan(null);
    api.get(`/admin/pelanggan/${id}`).then(({ data }) => aktif && setPelanggan(data)).catch(() => {});
    return () => { aktif = false; };
  }, [id]);

  return (
    <header className="flex min-h-16 shrink-0 items-center gap-2 border-b border-slate-200 px-3 py-2 lg:px-4">
      <Link to="/admin/chat" aria-label="Kembali ke daftar chat" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg hover:bg-slate-100 lg:hidden"><ArrowBack /></Link>
      <Inisial nama={pelanggan?.name || nama || 'Pelanggan'} className="hidden sm:grid" />
      <div className="ml-1 min-w-0 flex-1">
        <h2 className="truncate text-base font-bold text-slate-900">{pelanggan?.name || nama || 'Pelanggan'}</h2>
        <p className="min-h-5 truncate text-[13px] leading-5 text-slate-600 tabular-nums">
          <SedangMengetik lainnya={pelanggan && `${pelanggan.phone_number}, ${pelanggan.total_pesanan} pesanan`} />
        </p>
      </div>
      {pelanggan?.total_pesanan > 0 && (
        <AdminButton as={Link} to={`/admin/pesanan?cari=${encodeURIComponent(pelanggan.email)}`} compact>Pesanan</AdminButton>
      )}
    </header>
  );
}

function BelumAdaPesan() {
  return (
    <div className="mx-auto max-w-xs py-10 text-center text-sm leading-6 text-slate-600">
      <p className="font-bold text-slate-900">Belum ada pesan</p>
      <p>Tulis pesan pertama. Pelanggan melihatnya di chat dan lonceng akunnya.</p>
    </div>
  );
}

export default function ChatPage() {
  const [params] = useSearchParams();
  const aktif = Number(params.get('pelanggan')) || null;
  const tikChat = useKabarStore((s) => s.tikChat);
  const [cari, setCari] = useState('');
  const [daftar, setDaftar] = useState(null);
  const [gagal, setGagal] = useState(false);

  useEffect(() => {
    let current = true;
    const jeda = setTimeout(async () => {
      try {
        const { data } = await api.get('/admin/chat', { params: { cari } });
        if (current) { setDaftar(data); setGagal(false); }
      } catch {
        if (current) setGagal(true);
      }
    }, cari ? 250 : 0);
    return () => { current = false; clearTimeout(jeda); };
  }, [cari, tikChat]);

  return (
    <AdminLayout activeTab="chat" title="Chat pelanggan">
      <div className="flex h-full min-h-[360px] overflow-hidden rounded-xl border border-slate-200">
        <section aria-label="Daftar percakapan" className={`${aktif ? 'hidden lg:flex' : 'flex'} min-h-0 w-full flex-col lg:w-[320px] lg:shrink-0 lg:border-r lg:border-slate-200`}>
          <div className="shrink-0 border-b border-slate-200 p-4">
            <h1 className="text-xl font-bold tracking-tight">Chat pelanggan</h1>
            <input
              type="search"
              aria-label="Cari pelanggan"
              placeholder="Cari nama, email, atau nomor"
              value={cari}
              onChange={(e) => setCari(e.target.value)}
              className="mt-3 min-h-11 w-full rounded-lg border border-slate-500 px-3 text-sm"
            />
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {gagal && <p role="alert" className="p-4 text-sm text-rose-800">Daftar chat gagal dimuat. Muat ulang halaman.</p>}
            {!daftar && !gagal && <p className="p-4 text-sm text-slate-600">Memuat percakapan...</p>}
            {daftar?.length === 0 && (
              <p className="p-4 text-sm leading-6 text-slate-600">
                {cari ? 'Percakapan tidak ditemukan.' : 'Belum ada percakapan.'}{' '}
                <Link to="/admin/pelanggan" className="font-semibold text-slate-900 underline underline-offset-4">Mulai chat dari data pelanggan</Link>
              </p>
            )}
            <ul className="divide-y divide-slate-100">
              {daftar?.map((item) => <Percakapan key={item.id} item={item} aktif={item.id === aktif} />)}
            </ul>
          </div>
        </section>
        <section aria-label="Isi percakapan" className={`${aktif ? 'flex' : 'hidden lg:flex'} min-h-0 min-w-0 flex-1 flex-col`}>
          {aktif ? (
            <>
              <KepalaRuang id={aktif} nama={daftar?.find((d) => d.id === aktif)?.nama} />
              <RuangChat key={aktif} alamat={`/admin/chat/${aktif}`} admin fokus kosong={<BelumAdaPesan />} />
            </>
          ) : (
            <div className="m-auto max-w-xs px-6 text-center text-sm leading-6 text-slate-600">
              <ForumOutlined className="mb-2 text-slate-500" />
              <p className="font-bold text-slate-900">Pilih percakapan</p>
              <p>Isi chat pelanggan yang dipilih di daftar kiri tampil di sini.</p>
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
