import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../services/api';
import { useKabarStore } from '../stores/kabarStore';
import { bacaGalat } from '../utils/formatters';

const AWAL = { pesan: null, pelanggan: null, adaLama: false, dibacaSampai: 0, galat: null };

function gabung(lama, baru) {
  const semua = new Map(lama.map((p) => [p.id, p]));
  baru.forEach((p) => semua.set(p.id, { ...semua.get(p.id), ...p }));
  return [...semua.values()].sort((a, b) => a.id - b.id);
}

/** Satu percakapan. `alamat` "/chat" untuk pelanggan, "/admin/chat/{id}" untuk admin. */
export function useChat(alamat) {
  const [ruang, setRuang] = useState(AWAL);
  const [antre, setAntre] = useState([]);
  const tikChat = useKabarStore((s) => s.tikChat);
  const terakhir = useRef(null);
  const nomorAntre = useRef(0);

  const muatAwal = useCallback(async () => {
    setRuang(AWAL);
    terakhir.current = null;
    try {
      const { data } = await api.get(alamat);
      terakhir.current = data.pesan.at(-1)?.id ?? 0;
      setRuang({ ...AWAL, pesan: data.pesan, pelanggan: data.pelanggan, adaLama: data.ada_lama, dibacaSampai: data.dibaca_sampai });
    } catch (err) {
      setRuang({ ...AWAL, galat: bacaGalat(err).umum || 'Percakapan gagal dimuat.' });
    }
  }, [alamat]);

  useEffect(() => { muatAwal(); }, [muatAwal]);

  useEffect(() => {
    let aktif = true;
    const muatBaru = async () => {
      if (terakhir.current === null) return;
      try {
        const { data } = await api.get(alamat, { params: { sesudah: terakhir.current } });
        if (!aktif) return;
        terakhir.current = Math.max(terakhir.current, data.pesan.at(-1)?.id ?? 0);
        if (data.pesan.some((p) => !p.saya)) useKabarStore.setState({ mengetik: false });
        setRuang((r) => ({ ...r, pesan: gabung(r.pesan || [], data.pesan), dibacaSampai: data.dibaca_sampai }));
        if (data.pesan.length === 100) muatBaru();
      } catch {
        // Kabar berikutnya mengambil ulang dari pesan terakhir yang sudah tampil.
      }
    };
    muatBaru();
    return () => { aktif = false; };
  }, [alamat, tikChat]);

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
    setRuang((r) => ({ ...r, pesan: gabung(data.pesan, r.pesan), adaLama: data.ada_lama }));
  };

  const kirim = async ({ isi, foto, kunci = ++nomorAntre.current }) => {
    const butir = { kunci, isi, foto };
    setAntre((a) => [...a.filter((x) => x.kunci !== kunci), butir]);
    const form = new FormData();
    if (isi) form.append('isi', isi);
    if (foto) form.append('foto', foto);
    try {
      const { data } = await api.post(alamat, form);
      setAntre((a) => a.filter((x) => x.kunci !== kunci));
      setRuang((r) => ({ ...r, pesan: gabung(r.pesan || [], [{ ...data, kunci }]) }));
    } catch (err) {
      const galat = Object.values(bacaGalat(err))[0];
      setAntre((a) => a.map((x) => (x.kunci === kunci ? { ...x, galat } : x)));
    }
  };

  const buang = (kunci) => setAntre((a) => a.filter((x) => x.kunci !== kunci));

  return { ...ruang, antre, muatAwal, muatLama, kirim, buang };
}
