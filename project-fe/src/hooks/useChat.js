import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../services/api';
import { useKabarStore } from '../stores/kabarStore';
import { bacaGalat } from '../utils/formatters';

const AWAL = { pesan: null, pelanggan: null, adaLama: false, dibacaSampai: 0 };

function gabung(lama, baru) {
  const semua = new Map(lama.map((p) => [p.id, p]));
  baru.forEach((p) => semua.set(p.id, { ...semua.get(p.id), ...p }));
  return [...semua.values()].sort((a, b) => a.id - b.id);
}

let nomorAntre = 0;

/** Satu percakapan. `alamat` "/chat" untuk pelanggan, "/admin/chat/{id}" untuk admin. */
export function useChat(alamat) {
  const ruang = useKabarStore((s) => s.ruang[alamat]) || AWAL;
  const tikChat = useKabarStore((s) => s.tikChat);
  const [galat, setGalat] = useState(null);
  const [antre, setAntre] = useState([]);
  const giliran = useRef(Promise.resolve());

  const ambil = useCallback(() => useKabarStore.getState().ruang[alamat], [alamat]);
  const simpan = useCallback((baru) => useKabarStore.setState((s) => ({ ruang: { ...s.ruang, [alamat]: { ...s.ruang[alamat], ...baru } } })), [alamat]);

  const muat = useCallback(async () => {
    const lama = ambil();
    try {
      const { data } = await api.get(alamat, { params: lama && { sesudah: lama.terakhir } });
      const terakhir = Math.max(lama?.terakhir ?? 0, data.pesan.at(-1)?.id ?? 0);
      if (!lama) {
        simpan({ terakhir, pesan: data.pesan, pelanggan: data.pelanggan, adaLama: data.ada_lama, dibacaSampai: data.dibaca_sampai });
        setGalat(null);
        return;
      }
      if (data.pesan.some((p) => !p.saya)) useKabarStore.setState({ mengetik: false });
      simpan({ terakhir, pesan: gabung(ambil().pesan, data.pesan), pelanggan: data.pelanggan, dibacaSampai: data.dibaca_sampai });
      if (data.pesan.length === 100) await muat();
    } catch (err) {
      // Percakapan yang sudah tampil tetap dipakai; kabar berikutnya mengambil ulang dari pesan terakhir.
      if (!lama) setGalat(bacaGalat(err).umum || 'Percakapan gagal dimuat.');
    }
  }, [alamat, ambil, simpan]);

  // Satu permintaan pada satu waktu. Kabar yang datang selama memuat diambil setelahnya, jadi tidak ada pesan terlewat.
  useEffect(() => {
    let perlu = true;
    giliran.current = giliran.current.then(() => perlu && muat());
    return () => { perlu = false; };
  }, [muat, tikChat]);

  const muatAwal = () => {
    setGalat(null);
    giliran.current = giliran.current.then(muat);
  };

  const pesanLawan = ruang.pesan?.findLast((p) => !p.saya)?.id;
  const ditandai = useRef(0);
  useEffect(() => {
    if (!pesanLawan || pesanLawan <= ditandai.current || document.visibilityState !== 'visible') return;
    ditandai.current = pesanLawan;
    api.post(`${alamat}/dibaca`, { sampai: pesanLawan })
      .then(() => {
        const { tersambung, muat } = useKabarStore.getState();
        if (!tersambung) muat();
      })
      .catch(() => { ditandai.current = 0; });
  }, [alamat, pesanLawan, tikChat]);

  const muatLama = async () => {
    const { data } = await api.get(alamat, { params: { sebelum: ruang.pesan[0].id } });
    simpan({ pesan: gabung(data.pesan, ambil().pesan), adaLama: data.ada_lama });
  };

  const kirim = async ({ isi, foto, kunci = ++nomorAntre }) => {
    const butir = { kunci, isi, foto };
    setAntre((a) => [...a.filter((x) => x.kunci !== kunci), butir]);
    const form = new FormData();
    if (isi) form.append('isi', isi);
    if (foto) form.append('foto', foto);
    try {
      const { data } = await api.post(alamat, form);
      setAntre((a) => a.filter((x) => x.kunci !== kunci));
      if (ambil()) simpan({ pesan: gabung(ambil().pesan, [{ ...data, kunci }]) });
      else muatAwal();
    } catch (err) {
      const galat = Object.values(bacaGalat(err))[0];
      setAntre((a) => a.map((x) => (x.kunci === kunci ? { ...x, galat } : x)));
    }
  };

  const buang = (kunci) => setAntre((a) => a.filter((x) => x.kunci !== kunci));

  return { ...ruang, galat, antre, muatAwal, muatLama, kirim, buang };
}
