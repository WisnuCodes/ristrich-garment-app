import { useEffect, useMemo, useRef, useState } from 'react';
import AddPhotoAlternateOutlined from '@mui/icons-material/AddPhotoAlternateOutlined';
import Close from '@mui/icons-material/Close';
import VideocamOutlined from '@mui/icons-material/VideocamOutlined';
import { MAKS_BUKTI, MAKS_VIDEO_MB, TIPE_VIDEO, FORMAT_BUKTI } from '../../constants/garansi';
import { kecilkanFoto } from '../../utils/foto';

const video = (berkas) => berkas.type.startsWith('video/');

/** Foto dikecilkan di browser. Video dikirim apa adanya, jadi ukurannya diperiksa di sini. */
export default function PilihBukti({ berkas, onChange, error }) {
  const input = useRef(null);
  const [tolak, setTolak] = useState(null);
  const pratinjau = useMemo(() => berkas.map((f) => URL.createObjectURL(f)), [berkas]);
  useEffect(() => () => pratinjau.forEach((url) => URL.revokeObjectURL(url)), [pratinjau]);

  const tambah = async (e) => {
    const pilihan = [...e.target.files];
    e.target.value = '';
    let adaVideo = berkas.some(video);
    const alasan = [];
    const lolos = pilihan.filter((f) => {
      if (!video(f)) return true;
      if (!TIPE_VIDEO.includes(f.type)) alasan.push('Video harus MP4, MOV, atau WebM.');
      else if (f.size > MAKS_VIDEO_MB * 1024 * 1024) alasan.push(`Video ${Math.ceil(f.size / 1024 / 1024)} MB terlalu besar. Maksimal ${MAKS_VIDEO_MB} MB, coba rekam lebih singkat.`);
      else if (adaVideo) alasan.push('Hanya 1 video per klaim.');
      else { adaVideo = true; return true; }
      return false;
    });
    const sisa = MAKS_BUKTI - berkas.length;
    if (lolos.length > sisa) alasan.push(`Hanya ${MAKS_BUKTI} berkas per klaim, sisanya tidak ditambahkan.`);
    setTolak(alasan[0] || null);
    const siap = await Promise.all(lolos.slice(0, sisa).map((f) => (video(f) ? f : kecilkanFoto(f))));
    if (siap.length) onChange([...berkas, ...siap]);
  };

  const pesan = [error, tolak].filter(Boolean);
  return (
    <fieldset aria-describedby="bukti-keterangan">
      <legend className="mb-1.5 text-xs font-semibold text-slate-700">Foto atau video bukti <span className="font-bold text-rose-700">(wajib)</span></legend>
      <input ref={input} type="file" accept={`image/*,${TIPE_VIDEO.join(',')}`} multiple className="hidden" onChange={tambah} />
      {berkas.length === 0 ? (
        <button type="button" onClick={() => input.current.click()} className={`flex min-h-[88px] w-full flex-col items-center justify-center gap-1 rounded-lg border border-dashed px-4 text-sm font-semibold text-slate-900 hover:bg-slate-50 ${pesan.length ? 'border-rose-600' : 'border-slate-500'}`}>
          <span aria-hidden="true" className="flex gap-2 text-slate-600"><AddPhotoAlternateOutlined /><VideocamOutlined /></span>
          Tambah foto atau video
        </button>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {pratinjau.map((url, i) => (
            <li key={url} className="relative h-20 w-20 overflow-hidden rounded-lg border border-slate-300 bg-slate-900">
              {video(berkas[i])
                ? <video src={url} muted playsInline preload="metadata" aria-label={`Bukti ${i + 1}, video`} className="h-full w-full object-cover" />
                : <img src={url} alt={`Bukti ${i + 1}`} className="h-full w-full object-cover" />}
              {video(berkas[i]) && <span className="absolute bottom-0 left-0 rounded-tr-md bg-slate-950 px-1.5 py-0.5 text-[11px] font-semibold text-white">Video</span>}
              <button
                type="button"
                aria-label={`Hapus bukti ${i + 1}`}
                onClick={() => { setTolak(null); onChange(berkas.filter((_, n) => n !== i)); }}
                className="absolute right-0 top-0 grid h-8 w-8 place-items-center rounded-bl-lg bg-slate-950 text-white hover:bg-slate-700"
              >
                <Close sx={{ fontSize: 16 }} />
              </button>
            </li>
          ))}
          {berkas.length < MAKS_BUKTI && (
            <li>
              <button type="button" onClick={() => input.current.click()} className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-500 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <AddPhotoAlternateOutlined fontSize="small" /> Tambah
              </button>
            </li>
          )}
        </ul>
      )}
      {pesan.map((p) => <p key={p} role="alert" className="mt-1.5 text-xs font-medium text-rose-700">{p}</p>)}
      <p id="bukti-keterangan" className="mt-1.5 text-xs leading-5 text-slate-600">{FORMAT_BUKTI}</p>
    </fieldset>
  );
}
