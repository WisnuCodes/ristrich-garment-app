import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { IkonCek, IkonCekGanda, IkonFotoTambah, IkonJam, IkonKirim, IkonPanahBawah, IkonTutup } from '../atoms/ikon';
import { Link } from 'react-router-dom';
import FotoPribadi from '../molecules/FotoPribadi';
import Inisial from '../atoms/Inisial';
import { useChat } from '../../hooks/useChat';
import { useMengetik } from '../../hooks/useMengetik';
import { useKabarStore } from '../../stores/kabarStore';
import { formatTanggal } from '../../utils/formatters';
import { kecilkanFoto } from '../../utils/foto';

const JAM = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' });

function labelHari(waktu) {
  const hari = new Date(waktu).toDateString();
  if (hari === new Date().toDateString()) return 'Hari ini';
  if (hari === new Date(Date.now() - 86400000).toDateString()) return 'Kemarin';
  return formatTanggal(waktu, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

const PILIHAN_IKON = {
  dibaca: [IkonCekGanda, 'Dibaca', 'text-amber-400'],
  terkirim: [IkonCek, 'Terkirim', 'text-slate-300'],
  mengirim: [IkonJam, 'Mengirim', 'text-slate-300'],
};

/** Nomor resi di dalam pesan menjadi tautan ke pesanannya. */
function IsiPesan({ isi, admin }) {
  const tutupChat = useKabarStore((s) => s.tutupChat);
  return isi.split(/(RG-\d{4}-\d{4}(?!\d))/i).map((bagian, i) => (i % 2 ? (
    <Link key={i} to={admin ? `/admin/pesanan?cari=${bagian}` : `/lacak?resi=${bagian.toUpperCase()}`} onClick={admin ? undefined : tutupChat} className="font-semibold underline decoration-amber-500 decoration-2 underline-offset-4 whitespace-nowrap tabular-nums">{bagian}</Link>
  ) : bagian));
}

function Balon({ admin, saya, akhir, foto, isi, jam, waktu, status }) {
  const [Ikon, label, warna] = PILIHAN_IKON[status] || [];
  return (
    <div className={`w-fit max-w-full overflow-hidden rounded-2xl p-1 text-sm leading-6 ${
      saya ? 'bg-slate-950 text-white' : 'border border-slate-300 bg-white text-slate-950'
    } ${akhir ? (saya ? 'rounded-br' : 'rounded-bl') : ''}`}>
      {foto}
      <div className={`flex flex-wrap items-end justify-end gap-x-3 px-2.5 ${foto ? 'w-60 max-w-full pt-1' : 'pt-1'}`}>
        {isi && <p className="mr-auto min-w-0 whitespace-pre-wrap break-words [overflow-wrap:anywhere]"><IsiPesan isi={isi} admin={admin} /></p>}
        <span className={`flex shrink-0 items-center gap-1 pb-0.5 text-xs leading-5 tabular-nums ${saya ? 'text-slate-300' : 'text-slate-600'}`}>
          {jam && <time dateTime={waktu}>{jam}</time>}
          {Ikon && <Ikon titleAccess={label} className={warna} sx={{ fontSize: 16 }} />}
        </span>
      </div>
    </div>
  );
}

function Baris({ saya, awal, akhir, nama, tanda, masuk, children }) {
  return (
    <div className={`flex items-end gap-2 ${saya ? 'justify-end pl-10' : 'pr-10'} ${awal ? 'pt-4' : 'pt-1'} ${masuk ? (saya ? 'chat-kirim' : 'chat-masuk') : ''}`}>
      {!saya && (akhir ? tanda : <span className="w-7 shrink-0" />)}
      <div className={`flex min-w-0 max-w-[520px] flex-col ${saya ? 'items-end' : 'items-start'}`}>
        {awal && nama && <p className="mb-1 px-1 text-xs font-medium text-slate-600">{nama}</p>}
        {children}
      </div>
    </div>
  );
}

/** Tanda mengetik: jarum yang menjahit benang kuning ke kanan. */
function Menjahit() {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 20" className="h-5 w-12 shrink-0" fill="none" strokeLinecap="round">
      <path className="chat-benang" pathLength="1" d="M2 14H34" stroke="#d97706" strokeWidth="3" />
      <g className="chat-jarum"><path d="M34 14 43 3M41 6.5l1.4-1.8" stroke="currentColor" strokeWidth="2" /></g>
    </svg>
  );
}

/** Keterangan di kepala chat; berganti selama lawan bicara mengetik. */
export function SedangMengetik({ lainnya }) {
  const mengetik = useKabarStore((s) => s.mengetik);
  return (
    <span role="status">
      {mengetik ? <span className="inline-flex items-center gap-2 font-semibold">Sedang mengetik <Menjahit /></span> : lainnya}
    </span>
  );
}

/** Bentuk percakapan selama isinya dimuat. Baru terlihat kalau memuatnya lebih lama dari sekejap. */
function KerangkaChat() {
  return (
    <div role="status" className="chat-kerangka">
      <span className="sr-only">Memuat percakapan</span>
      {['58%', '42%', '64%', '36%', '50%'].map((lebar, i) => <span key={lebar} data-saya={i % 2 || undefined} style={{ width: lebar }} />)}
    </div>
  );
}

function FotoAntre({ berkas }) {
  const [src, setSrc] = useState(null);
  useEffect(() => {
    const url = URL.createObjectURL(berkas);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [berkas]);
  return <img src={src || undefined} alt="Foto yang sedang dikirim" className="h-60 w-60 max-w-full rounded-xl object-cover opacity-70" />;
}

/** Pesan berurutan dari orang yang sama dalam lima menit tampil sebagai satu kelompok. */
const sekelompok = (a, b) => a && b && a.saya === b.saya && a.nama === b.nama
  && labelHari(a.waktu) === labelHari(b.waktu) && new Date(b.waktu) - new Date(a.waktu) < 300000;

function Penulis({ alamat, admin, kirim, fokus }) {
  const isi = useKabarStore((s) => s.draf[alamat] || '');
  const tulisDraf = useKabarStore((s) => s.tulisDraf);
  const tandaiMengetik = useMengetik(alamat, admin);
  const [foto, setFoto] = useState(null);
  const [terbang, setTerbang] = useState(0);
  const kotak = useRef(null);
  const pilih = useRef(null);
  const pratinjau = useMemo(() => foto && URL.createObjectURL(foto), [foto]);

  useEffect(() => () => pratinjau && URL.revokeObjectURL(pratinjau), [pratinjau]);
  useEffect(() => { if (fokus) kotak.current.focus({ preventScroll: true }); }, [fokus, alamat]);
  useLayoutEffect(() => {
    kotak.current.style.height = 'auto';
    kotak.current.style.height = `${Math.min(kotak.current.scrollHeight, 132)}px`;
  }, [isi]);

  const bisaKirim = Boolean(isi.trim() || foto);
  const submit = (e) => {
    e.preventDefault();
    if (!bisaKirim) return;
    kirim({ isi: isi.trim(), foto });
    tulisDraf(alamat, '');
    tandaiMengetik('');
    setFoto(null);
    setTerbang(terbang + 1);
    kotak.current.focus();
  };
  // Di layar sentuh, Enter membuat baris baru karena tombol Shift sulit dijangkau.
  const saatTombol = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia('(pointer: fine)').matches) submit(e);
  };

  return (
    <form onSubmit={submit} className="shrink-0 border-t border-slate-200 bg-white p-3">
      <div className="rounded-xl border border-slate-500 bg-white focus-within:border-slate-900 focus-within:ring-2 focus-within:ring-slate-300">
        {foto && (
          <div className="flex items-center gap-3 p-2 pb-0">
            <img src={pratinjau} alt="Foto yang akan dikirim" className="h-16 w-16 rounded-lg border border-slate-200 object-cover" />
            <button type="button" onClick={() => setFoto(null)} className="inline-flex min-h-9 items-center gap-1 rounded-md px-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-100">
              <IkonTutup sx={{ fontSize: 16 }} /> Hapus foto
            </button>
          </div>
        )}
        <div className="flex items-end gap-1 p-1">
          <input
            ref={pilih}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const berkas = e.target.files[0];
              e.target.value = '';
              if (berkas) setFoto(await kecilkanFoto(berkas));
            }}
          />
          <button type="button" onClick={() => pilih.current.click()} aria-label="Lampirkan foto" title="Lampirkan foto" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-slate-600 hover:bg-slate-100 hover:text-slate-900">
            <IkonFotoTambah />
          </button>
          <textarea
            ref={kotak}
            rows={1}
            maxLength={2000}
            value={isi}
            onChange={(e) => {
              tulisDraf(alamat, e.target.value);
              tandaiMengetik(e.target.value);
            }}
            onKeyDown={saatTombol}
            aria-label="Tulis pesan"
            placeholder="Tulis pesan"
            className="min-h-11 min-w-0 flex-1 resize-none bg-transparent px-1 py-[11px] text-base leading-[22px] text-slate-900 placeholder:text-slate-500 focus:outline-none sm:text-sm sm:leading-[22px]"
          />
          <button type="submit" disabled={!bisaKirim} aria-label="Kirim pesan" title="Kirim pesan" className="tombol tombol-accent tombol-md tombol-ikon">
            <IkonKirim key={terbang} fontSize="small" className={terbang ? 'chat-terbang' : ''} />
          </button>
        </div>
      </div>
    </form>
  );
}

/** Isi percakapan dan kotak tulis. `kosong` tampil saat belum ada pesan. */
export default function RuangChat({ alamat, admin = false, fokus = false, kosong }) {
  const { pesan, pelanggan, adaLama, dibacaSampai, galat, antre, muatAwal, muatLama, kirim, buang } = useChat(alamat);
  const tersambung = useKabarStore((s) => s.tersambung);
  const mengetik = useKabarStore((s) => s.mengetik);
  const layar = useRef(null);
  const diBawah = useRef(true);
  const tinggiLama = useRef(0);
  const [adaBaru, setAdaBaru] = useState(false);
  const [memuatLama, setMemuatLama] = useState(false);

  const keBawah = () => {
    layar.current.scrollTop = layar.current.scrollHeight;
    setAdaBaru(false);
  };

  const idAkhir = pesan?.at(-1)?.id;
  const idAwal = pesan?.[0]?.id;
  // Pesan yang sudah ada saat dibuka tidak ikut animasi masuk.
  const idMuat = useRef(null);
  if (!pesan) idMuat.current = null;
  else idMuat.current ??= idAkhir ?? 0;
  useLayoutEffect(() => {
    if (!layar.current) return;
    if (diBawah.current || antre.length) keBawah();
    else setAdaBaru(true);
  }, [idAkhir, antre]);
  useLayoutEffect(() => {
    if (mengetik && diBawah.current && layar.current) keBawah();
  }, [mengetik]);
  useLayoutEffect(() => {
    if (!tinggiLama.current) return;
    layar.current.scrollTop += layar.current.scrollHeight - tinggiLama.current;
    tinggiLama.current = 0;
  }, [idAwal]);

  // Kotak tulis yang meninggi atau layar yang mengecil tidak boleh menutupi pesan terakhir.
  useEffect(() => {
    const pengamat = new ResizeObserver(() => diBawah.current && keBawah());
    pengamat.observe(layar.current);
    return () => pengamat.disconnect();
  }, []);

  const saatGulir = () => {
    const { scrollHeight, scrollTop, clientHeight } = layar.current;
    diBawah.current = scrollHeight - scrollTop - clientHeight < 80;
    if (diBawah.current) setAdaBaru(false);
  };

  const ambilLama = async () => {
    setMemuatLama(true);
    tinggiLama.current = layar.current.scrollHeight;
    try {
      await muatLama();
    } catch {
      tinggiLama.current = 0;
    }
    setMemuatLama(false);
  };

  const tandaLawan = (nama) => <Inisial ukuran="kecil" nama={admin ? nama : undefined} />;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {!tersambung && (
        <p role="status" className="shrink-0 border-b border-amber-200 bg-amber-50 px-4 py-2 text-[13px] text-amber-900">
          Sambungan langsung terputus. Pesan baru diperiksa tiap 15 detik.
        </p>
      )}
      <div className="relative min-h-0 flex-1 bg-slate-100">
        <div ref={layar} onScroll={saatGulir} role="log" aria-label="Percakapan" tabIndex={0} className="h-full overflow-y-auto overscroll-contain px-4 py-4">
          {galat && (
            <div role="alert" className="py-10 text-center text-sm text-slate-700">
              {galat}
              <button type="button" onClick={muatAwal} className="mx-auto mt-2 block min-h-11 rounded-lg px-3 font-semibold text-slate-900 underline underline-offset-4">Coba lagi</button>
            </div>
          )}
          {!pesan && !galat && <KerangkaChat />}
          {pesan?.length === 0 && antre.length === 0 && kosong}
          {adaLama && (
            <button type="button" onClick={ambilLama} disabled={memuatLama} className="mx-auto mb-4 block min-h-9 rounded-md border border-slate-300 bg-white px-3 text-[13px] font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60">
              {memuatLama ? 'Memuat...' : 'Pesan sebelumnya'}
            </button>
          )}
          <ol key={alamat} className="chat-daftar">
            {/* Satu daftar, supaya pesan yang baru terkirim tetap elemen yang sama dan animasinya tidak terpotong. */}
            {[...(pesan || []).map((p, i) => {
              const hari = labelHari(p.waktu);
              const hariBaru = i === 0 || labelHari(pesan[i - 1].waktu) !== hari;
              const awal = !sekelompok(pesan[i - 1], p);
              const akhir = !sekelompok(p, pesan[i + 1]);
              return (
                <li key={p.kunci ? `antre-${p.kunci}` : p.id}>
                  {hariBaru && (
                    <p className={`text-center text-[13px] font-semibold text-slate-700 ${i ? 'pt-6' : ''}`}>{hari}</p>
                  )}
                  <Baris saya={p.saya} awal={awal} akhir={akhir} nama={admin && p.saya && p.nama} tanda={tandaLawan(p.nama)} masuk={(p.kunci || !p.saya) && p.id > idMuat.current}>
                    <Balon
                      admin={admin}
                      saya={p.saya}
                      akhir={akhir}
                      foto={p.foto && <FotoPribadi url={`/chat/foto/${p.id}`} alt={`foto dari ${p.nama}`} className="h-60 w-60 max-w-full !rounded-xl" />}
                      isi={p.isi}
                      waktu={p.waktu}
                      jam={JAM.format(new Date(p.waktu))}
                      status={p.saya && (p.id <= dibacaSampai ? 'dibaca' : 'terkirim')}
                    />
                  </Baris>
                </li>
              );
            }), ...antre.map((a) => (
              <li key={`antre-${a.kunci}`}>
                {false}
                <Baris saya awal masuk>
                  <Balon admin={admin} saya akhir foto={a.foto && <FotoAntre berkas={a.foto} />} isi={a.isi} status={!a.galat && 'mengirim'} />
                  {a.galat && (
                    <p role="alert" className="mt-1 px-1 text-right text-[13px] text-rose-800">
                      {a.galat}{' '}
                      <button type="button" onClick={() => kirim(a)} className="min-h-6 font-semibold underline underline-offset-2">Kirim ulang</button>{' '}
                      <button type="button" onClick={() => buang(a.kunci)} className="min-h-6 font-semibold underline underline-offset-2">Hapus</button>
                    </p>
                  )}
                </Baris>
              </li>
            ))]}
            {mengetik && pesan && (
              <li aria-hidden="true">
                <Baris awal akhir masuk tanda={tandaLawan(pesan.findLast((p) => !p.saya)?.nama || pelanggan?.name)}>
                  <span className="flex h-10 items-center rounded-2xl rounded-bl border border-slate-200 bg-white px-4 text-slate-700"><Menjahit /></span>
                </Baris>
              </li>
            )}
          </ol>
        </div>
        {adaBaru && (
          <button type="button" onClick={keBawah} className="absolute bottom-3 left-1/2 inline-flex min-h-9 -translate-x-1/2 items-center gap-1 rounded-md bg-slate-900 px-3 text-[13px] font-semibold text-white hover:bg-slate-700">
            <IkonPanahBawah sx={{ fontSize: 16 }} /> Pesan baru
          </button>
        )}
      </div>
      <Penulis alamat={alamat} admin={admin} kirim={kirim} fokus={fokus} />
    </div>
  );
}
