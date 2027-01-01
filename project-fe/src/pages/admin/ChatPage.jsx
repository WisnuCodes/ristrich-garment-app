import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { IkonCari, IkonPanahKiri } from '../../components/atoms/ikon';
import AdminLayout from '../../components/templates/AdminLayout';
import AdminButton from '../../components/atoms/AdminButton';
import Hitungan from '../../components/atoms/Hitungan';
import Inisial from '../../components/atoms/Inisial';
import TabSaring from '../../components/molecules/TabSaring';
import DataPelangganChat from '../../components/organisms/DataPelangganChat';
import RuangChat, { SedangMengetik } from '../../components/organisms/RuangChat';
import api from '../../services/api';
import { useKabarStore } from '../../stores/kabarStore';
import { formatTanggal, waktuLalu } from '../../utils/formatters';

const MENUNGGU_TAMPIL = 3;
const JAM = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' });

/** Jam untuk hari ini, selebihnya hari atau tanggal, supaya nama pelanggan tetap punya tempat. */
function waktuRingkas(waktu) {
  const hari = new Date(waktu).toDateString();
  if (hari === new Date().toDateString()) return JAM.format(new Date(waktu));
  if (hari === new Date(Date.now() - 86400000).toDateString()) return 'Kemarin';
  return formatTanggal(waktu, { day: 'numeric', month: 'short' });
}

function Percakapan({ item, aktif }) {
  return (
    <li data-id={item.id}>
      <Link to={`/admin/chat?pelanggan=${item.id}`} aria-current={aktif ? 'true' : undefined} className="chat-orang">
        <Inisial nama={item.nama} className={aktif ? '!bg-amber-500 !text-slate-950' : ''} />
        <span className="min-w-0 flex-1">
          <span className="flex items-baseline justify-between gap-2">
            <span className={`truncate text-sm ${item.belum_dibaca ? 'font-bold' : 'font-semibold'}`}>{item.nama}</span>
            <time dateTime={item.waktu} className="chat-orang-redup shrink-0 font-mono text-xs">{waktuRingkas(item.waktu)}</time>
          </span>
          <span className="mt-0.5 flex min-h-5 items-center gap-2">
            <span className={`min-w-0 flex-1 truncate text-[13px] ${item.belum_dibaca ? 'font-semibold' : 'chat-orang-redup'}`}>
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

/** Daftar chat. Percakapan yang naik karena pesan baru digeser dari tempat lamanya, latar pilihan mengikuti yang dibuka. */
function DaftarChat({ daftar, aktif }) {
  const ul = useRef(null);
  const letak = useRef(null);
  const aktifLama = useRef(aktif);

  useLayoutEffect(() => {
    const tenang = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const baru = new Map([...ul.current.children].map((li) => [li.dataset.id, li.offsetTop]));
    [...ul.current.children].forEach((li) => {
      const beda = letak.current?.get(li.dataset.id) - li.offsetTop;
      if (beda && !tenang) li.animate([{ transform: `translateY(${beda}px)` }, { transform: 'none' }], { duration: 360, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    });
    if (aktifLama.current !== aktif) {
      const dari = baru.get(String(aktifLama.current));
      const ke = baru.get(String(aktif));
      if (ke != null) ul.current.style.setProperty('--dari', `${dari == null ? 0 : dari - ke}px`);
      aktifLama.current = aktif;
    }
    letak.current = baru;
  }, [daftar, aktif]);

  return <ul ref={ul} className="relative p-2">{daftar.map((item) => <Percakapan key={item.id} item={item} aktif={item.id === aktif} />)}</ul>;
}

function KepalaRuang({ id, nama, buka, onBuka }) {
  const pelanggan = useKabarStore((s) => s.ruang[`/admin/chat/${id}`]?.pelanggan);
  return (
    <header className="flex min-h-16 shrink-0 items-center gap-2 border-b border-slate-200 px-3 py-2 lg:px-4">
      <Link to="/admin/chat" aria-label="Kembali ke daftar chat" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg hover:bg-slate-100 lg:hidden"><IkonPanahKiri /></Link>
      <Inisial nama={pelanggan?.name || nama || 'Pelanggan'} className="hidden sm:grid" />
      <div className="ml-1 min-w-0 flex-1">
        <h2 className="truncate text-base font-bold text-slate-900">{pelanggan?.name || nama || 'Pelanggan'}</h2>
        <p className="min-h-5 truncate text-[13px] leading-5 text-slate-600 tabular-nums">
          <SedangMengetik lainnya={pelanggan && [pelanggan.phone_number, `${pelanggan.total_pesanan} pesanan`].filter(Boolean).join(', ')} />
        </p>
      </div>
      <span className="chat-data-tombol"><AdminButton compact onClick={onBuka} aria-expanded={buka} aria-controls="data-pelanggan">Data dan pesanan</AdminButton></span>
    </header>
  );
}

function BelumAdaPesan() {
  return (
    <div className="mx-auto max-w-xs py-10 text-center text-sm leading-6 text-slate-600">
      <p className="text-xl font-bold tracking-tight text-slate-900">Belum ada pesan</p>
      <p>Tulis pesan pertama. Pelanggan melihatnya di chat dan lonceng akunnya.</p>
    </div>
  );
}

/** Dua balon chat yang dijahit dengan satu benang. */
function BalonTerjahit() {
  return (
    <svg aria-hidden="true" viewBox="0 0 220 112" className="chat-jahitan" fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 10H104Q110 10 110 16V52Q110 58 104 58H32L16 72V58H10Q4 58 4 52V16Q4 10 10 10Z" fill="#fff" stroke="#0f172a" strokeWidth="2.5" />
      <path d="M116 42H210Q216 42 216 48V84Q216 90 210 90H204V104L188 90H116Q110 90 110 84V48Q110 42 116 42Z" fill="#0f172a" stroke="#0f172a" strokeWidth="2.5" />
      <path d="M20 34H62" stroke="#94a3b8" strokeWidth="3" />
      <path d="M152 66H200" stroke="#64748b" strokeWidth="3" />
      <path className="chat-jahitan-benang" d="M76 34H86C100 34 100 66 114 66H138" stroke="#d97706" strokeWidth="3.5" strokeDasharray="7 7" />
    </svg>
  );
}

/** Sebelum percakapan dipilih: siapa yang menunggu balasan, yang paling lama di atas. */
function BelumDipilih({ menunggu, ada }) {
  const urut = [...menunggu].sort((a, b) => new Date(a.waktu) - new Date(b.waktu));
  return (
    <div className="chat-awal">
      <div className="w-full max-w-md">
        <BalonTerjahit />
        <h2 className="mt-5 text-xl font-bold tracking-tight">{urut.length ? `${urut.length} pelanggan menunggu balasan` : ada ? 'Semua chat sudah dibalas' : 'Belum ada percakapan'}</h2>
        <p className="mt-1 text-sm text-slate-600">{urut.length ? 'Mulai dari yang paling lama menunggu.' : ada ? 'Pilih percakapan di daftar untuk membaca isinya lagi.' : 'Chat dari pelanggan langsung muncul di halaman ini.'}</p>
        {urut.length > 0 && (
          <ul className="mt-5 divide-y divide-slate-300 border-y border-slate-300">
            {urut.slice(0, MENUNGGU_TAMPIL).map((item, i) => (
              <li key={item.id} className="chat-menunggu" style={{ '--i': i }}>
                <span className="min-w-0 flex-1">
                  <strong className="block truncate text-sm font-semibold">{item.nama}</strong>
                  <span className="block truncate text-sm text-slate-600">{item.isi || 'Mengirim foto'}</span>
                  <span className="block text-[13px] font-medium text-amber-800">{waktuLalu(item.waktu)}</span>
                </span>
                <AdminButton as={Link} to={`/admin/chat?pelanggan=${item.id}`} compact>Balas<span className="sr-only"> {item.nama}</span></AdminButton>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default function ChatPage() {
  const [params] = useSearchParams();
  const aktif = Number(params.get('pelanggan')) || null;
  const tikChat = useKabarStore((s) => s.tikChat);
  const [cari, setCari] = useState('');
  const [saring, setSaring] = useState('semua');
  const [daftar, setDaftar] = useState(null);
  const [gagal, setGagal] = useState(false);
  const [ulang, setUlang] = useState(0);
  const [bukaData, setBukaData] = useState(false);
  const ruang = useRef(null);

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
  }, [cari, tikChat, ulang]);

  useEffect(() => setBukaData(false), [aktif]);

  const menunggu = daftar?.filter((d) => !d.dari_admin) || [];
  // Yang sedang dibuka tetap tampil di tab ini, supaya tidak hilang dari daftar begitu dibalas.
  const tampil = saring === 'menunggu' ? daftar?.filter((d) => !d.dari_admin || d.id === aktif) : daftar;

  const tutupData = () => {
    setBukaData(false);
    ruang.current.querySelector('[aria-controls="data-pelanggan"]')?.focus();
  };

  const tulisKabar = (isi) => {
    const { draf, tulisDraf } = useKabarStore.getState();
    const alamat = `/admin/chat/${aktif}`;
    const lama = draf[alamat]?.trim();
    if (!lama?.includes(isi)) tulisDraf(alamat, lama ? `${lama}\n${isi}` : isi);
    setBukaData(false);
    ruang.current.querySelector('textarea').focus();
  };

  return (
    <AdminLayout activeTab="chat" title="Chat pelanggan">
      <div className="chat-kerja" data-terbuka={aktif ? true : undefined}>
        <section aria-label="Daftar percakapan" className="chat-sisi">
          <div className="shrink-0 px-4 pt-5">
            <h1 className="text-2xl font-bold tracking-tight">Chat pelanggan</h1>
            <div className="relative mt-3">
              <IkonCari className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" />
              <input type="search" aria-label="Cari pelanggan" placeholder="Cari nama, email, atau nomor" value={cari} onChange={(e) => setCari(e.target.value)}
                className="min-h-11 w-full rounded-lg border border-slate-500 bg-white pl-11 pr-3 text-sm text-slate-900 placeholder:text-slate-600" />
            </div>
            <div className="mt-2">
              <TabSaring label="Saring percakapan" aktif={saring} onPilih={setSaring}
                tab={[{ nilai: 'semua', nama: 'Semua', jumlah: daftar?.length }, { nilai: 'menunggu', nama: 'Menunggu balasan', jumlah: daftar && menunggu.length, perlu: true }]} />
            </div>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {gagal && <p role="alert" className="p-4 text-sm text-rose-800">Daftar chat gagal dimuat. <button type="button" onClick={() => setUlang(ulang + 1)} className="min-h-6 font-semibold underline underline-offset-4">Coba lagi</button></p>}
            {!daftar && !gagal && <div role="status" className="chat-tunggu-daftar"><span className="sr-only">Memuat percakapan...</span>{[0, 1, 2, 3].map((n) => <i key={n} />)}</div>}
            {tampil?.length === 0 && (
              <p className="p-4 text-sm leading-6 text-slate-600">
                {cari ? 'Percakapan tidak ditemukan. ' : saring === 'menunggu' ? 'Tidak ada pelanggan yang menunggu balasan.' : 'Belum ada percakapan. '}
                {(cari || saring === 'semua') && <Link to="/admin/pelanggan" className="font-semibold text-slate-900 underline underline-offset-4">Mulai chat dari data pelanggan</Link>}
              </p>
            )}
            {tampil && <DaftarChat daftar={tampil} aktif={aktif} />}
          </div>
        </section>

        <section ref={ruang} aria-label="Isi percakapan" className="chat-ruang">
          {aktif ? (
            <>
              <KepalaRuang id={aktif} nama={daftar?.find((d) => d.id === aktif)?.nama} buka={bukaData} onBuka={() => setBukaData(true)} />
              <RuangChat key={aktif} alamat={`/admin/chat/${aktif}`} admin fokus kosong={<BelumAdaPesan />} />
            </>
          ) : daftar && !cari && <BelumDipilih menunggu={menunggu} ada={daftar.length > 0} />}
        </section>

        {aktif && <DataPelangganChat key={aktif} id={aktif} buka={bukaData} onTutup={tutupData} onKabar={tulisKabar} />}
      </div>
    </AdminLayout>
  );
}
