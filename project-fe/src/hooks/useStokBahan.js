import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../services/api';

export function useStokBahan() {
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);
  const request = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++request.current;
    try {
      const { data } = await api.get('/stok-bahan');
      if (request.current !== id) return;
      setItems(data);
      setFailed(false);
    } catch {
      if (request.current === id) setFailed(true);
    }
  }, []);

  useEffect(() => {
    refresh();
    const timer = setInterval(() => {
      if (!document.hidden) refresh();
    }, 30000);
    window.addEventListener('focus', refresh);
    return () => {
      request.current++;
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
    };
  }, [refresh]);

  return { items, failed, refresh };
}

/** Alasan bahan masuk daftar perlu diisi. */
export function keteranganStok({ tersedia, batas_menipis, ukuran, ukuran_kurang }) {
  if (tersedia === 0) return 'Habis di semua ukuran';
  const habis = ukuran_kurang.filter((u) => ukuran[u] === 0);
  const sisa = ukuran_kurang.filter((u) => ukuran[u] > 0).map((u) => `${u} sisa ${ukuran[u]}`);
  const rinci = [habis.length && `${habis.join(', ')} habis`, ...sisa].filter(Boolean).join(', ');
  return tersedia <= batas_menipis ? `Total di bawah batas ${batas_menipis.toLocaleString('id-ID')} pcs` : `Ukuran ${rinci}`;
}

export function stockLabel(value) {
  if (value == null) return 'Belum diatur';
  return value === 0 ? 'Habis' : value.toLocaleString('id-ID') + ' pcs';
}
