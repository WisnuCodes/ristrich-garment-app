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

export function stockLabel(value) {
  if (value == null) return 'Belum diatur';
  return value === 0 ? 'Habis' : value.toLocaleString('id-ID') + ' pcs';
}
