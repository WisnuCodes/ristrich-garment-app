import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import AddPhotoAlternateOutlined from '@mui/icons-material/AddPhotoAlternateOutlined';
import SendOutlined from '@mui/icons-material/SendOutlined';
import Close from '@mui/icons-material/Close';
import ArrowDownward from '@mui/icons-material/ArrowDownward';
import FotoPribadi from '../molecules/FotoPribadi';
import Spinner from '../atoms/Spinner';
import { useChat } from '../../hooks/useChat';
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

function Balon({ saya, children, keterangan }) {
  return (
    <div className={`flex flex-col ${saya ? 'items-end' : 'items-start'}`}>
      <div className={`max-w-[84%] space-y-2 rounded-xl px-3.5 py-2.5 text-sm leading-6 ${
        saya ? 'rounded-br-sm bg-slate-900 text-white' : 'rounded-bl-sm border border-slate-200 bg-white text-slate-900'
      }`}>
        {children}
      </div>
      <div className="mt-1 px-1 text-xs text-slate-600 tabular-nums">{keterangan}</div>
    </div>
  );
}

const Teks = ({ children }) => children && <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">{children}</p>;

function Penulis({ alamat, kirim, fokus }) {
  const isi = useKabarStore((s) => s.draf[alamat] || '');
  const tulisDraf = useKabarStore((s) => s.tulisDraf);
  const [foto, setFoto] = useState(null);
  const kotak = useRef(null);
  const pilih = useRef(null);
  const pratinjau = useMemo(() => foto && URL.createObjectURL(foto), [foto]);

  useEffect(() => () => pratinjau && URL.revokeObjectURL(pratinjau), [pratinjau]);
  useEffect(() => { if (fokus) kotak.current.focus({ preventScroll: true }); }, [fokus, alamat]);
  useLayoutEffect(() => {
    kotak.current.style.height = 'auto';
    kotak.current.style.height = `${Math.min(kotak.current.scrollHeight + 2, 132)}px`;
  }, [isi]);

  const bisaKirim = Boolean(isi.trim() || foto);
  const submit = (e) => {
    e.preventDefault();
    if (!bisaKirim) return;
    kirim({ isi: isi.trim(), foto });
    tulisDraf(alamat, '');
    setFoto(null);
    kotak.current.focus();
  };
  // Di layar sentuh, Enter membuat baris baru karena tombol Shift sulit dijangkau.
  const saatTombol = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && window.matchMedia('(pointer: fine)').matches) submit(e);
  };

  return (
    <form onSubmit={submit} className="shrink-0 border-t border-slate-200 bg-white p-3">
      {foto && (
        <div className="mb-2 flex items-center gap-3">
          <img src={pratinjau} alt="Foto yang akan dikirim" className="h-16 w-16 rounded-lg border border-slate-200 object-cover" />
          <button type="button" onClick={() => setFoto(null)} className="inline-flex min-h-9 items-center gap-1 rounded-md px-2 text-[13px] font-semibold text-slate-700 hover:bg-slate-100">
            <Close sx={{ fontSize: 16 }} /> Hapus foto
          </button>
        </div>
      )}
      <div className="flex items-end gap-1.5">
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
          <AddPhotoAlternateOutlined />
        </button>
        <textarea
          ref={kotak}
          rows={1}
          maxLength={2000}
          value={isi}
          onChange={(e) => tulisDraf(alamat, e.target.value)}
          onKeyDown={saatTombol}
          aria-label="Tulis pesan"
          placeholder="Tulis pesan"
          className="min-h-11 min-w-0 flex-1 resize-none rounded-lg border border-slate-500 bg-white px-3 py-2.5 text-base leading-[22px] text-slate-900 placeholder:text-slate-500 focus:border-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-300 sm:text-sm sm:leading-[22px]"
        />
        <button type="submit" disabled={!bisaKirim} aria-label="Kirim pesan" title="Kirim pesan" className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-amber-500 text-slate-950 hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500">
          <SendOutlined fontSize="small" />
        </button>
      </div>
    </form>
  );
}

/** Isi percakapan dan kotak tulis. `kosong` tampil saat belum ada pesan. */
export default function RuangChat({ alamat, admin = false, fokus = false, kosong }) {
  const { pesan, adaLama, dibacaSampai, galat, antre, muatAwal, muatLama, kirim, buang } = useChat(alamat);
  const tersambung = useKabarStore((s) => s.tersambung);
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
  useLayoutEffect(() => {
    if (!layar.current) return;
    if (diBawah.current || antre.length) keBawah();
    else setAdaBaru(true);
  }, [idAkhir, antre.length]);
  useLayoutEffect(() => {
    if (!tinggiLama.current) return;
    layar.current.scrollTop += layar.current.scrollHeight - tinggiLama.current;
    tinggiLama.current = 0;
  }, [idAwal]);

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

  const sayaAkhir = pesan?.findLast((p) => p.saya)?.id;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      {!tersambung && (
        <p role="status" className="shrink-0 border-b border-amber-200 bg-amber-50 px-4 py-2 text-[13px] text-amber-900">
          Sambungan langsung terputus. Pesan baru diperiksa tiap 15 detik.
        </p>
      )}
      <div className="relative min-h-0 flex-1 bg-slate-50">
        <div ref={layar} onScroll={saatGulir} role="log" aria-label="Percakapan" tabIndex={0} className="h-full overflow-y-auto overscroll-contain px-4 py-4">
          {galat && (
            <div role="alert" className="py-10 text-center text-sm text-slate-700">
              {galat}
              <button type="button" onClick={muatAwal} className="mx-auto mt-2 block min-h-11 rounded-lg px-3 font-semibold text-slate-900 underline underline-offset-4">Coba lagi</button>
            </div>
          )}
          {!pesan && !galat && <div className="grid h-full place-items-center"><Spinner size={24} label="Memuat percakapan..." /></div>}
          {pesan?.length === 0 && antre.length === 0 && kosong}
          {adaLama && (
            <button type="button" onClick={ambilLama} disabled={memuatLama} className="mx-auto mb-4 block min-h-9 rounded-md border border-slate-300 bg-white px-3 text-[13px] font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60">
              {memuatLama ? 'Memuat...' : 'Pesan sebelumnya'}
            </button>
          )}
          <ol className="space-y-3">
            {pesan?.map((p, i) => {
              const hari = labelHari(p.waktu);
              return (
                <li key={p.id}>
                  {(i === 0 || labelHari(pesan[i - 1].waktu) !== hari) && (
                    <p className="pb-3 pt-1 text-center text-xs font-medium text-slate-600">{hari}</p>
                  )}
                  <Balon
                    saya={p.saya}
                    keterangan={[
                      admin && p.saya && p.nama,
                      <time key="jam" dateTime={p.waktu}>{JAM.format(new Date(p.waktu))}</time>,
                      p.id === sayaAkhir && (p.id <= dibacaSampai ? 'Dibaca' : 'Terkirim'),
                    ].filter(Boolean).flatMap((x, n) => (n ? [', ', x] : [x]))}
                  >
                    {p.foto && <FotoPribadi url={`/chat/foto/${p.id}`} alt={`foto dari ${p.nama}`} />}
                    <Teks>{p.isi}</Teks>
                  </Balon>
                </li>
              );
            })}
            {antre.map((a) => (
              <li key={`antre-${a.kunci}`}>
                <Balon
                  saya
                  keterangan={a.galat ? (
                    <span role="alert" className="text-rose-800">
                      {a.galat}{' '}
                      <button type="button" onClick={() => kirim(a)} className="min-h-6 font-semibold underline underline-offset-2">Kirim ulang</button>{' '}
                      <button type="button" onClick={() => buang(a.kunci)} className="min-h-6 font-semibold underline underline-offset-2">Hapus</button>
                    </span>
                  ) : 'Mengirim...'}
                >
                  {a.foto && <p className="text-slate-200">Foto terlampir</p>}
                  <Teks>{a.isi}</Teks>
                </Balon>
              </li>
            ))}
          </ol>
        </div>
        {adaBaru && (
          <button type="button" onClick={keBawah} className="absolute bottom-3 left-1/2 inline-flex min-h-9 -translate-x-1/2 items-center gap-1 rounded-md bg-slate-900 px-3 text-[13px] font-semibold text-white hover:bg-slate-700">
            <ArrowDownward sx={{ fontSize: 16 }} /> Pesan baru
          </button>
        )}
      </div>
      <Penulis alamat={alamat} kirim={kirim} fokus={fokus} />
    </div>
  );
}
