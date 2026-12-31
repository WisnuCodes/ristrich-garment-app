import { useCallback, useEffect, useState } from 'react';
import { catalogService } from '../services/trackingService';

/** Produk, harga, dan bahan dari server. `items` bernilai null selama belum termuat. */
export function useProduk() {
  const [items, setItems] = useState(null);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(() => {
    setFailed(false);
    return catalogService.getLayanan().then((res) => setItems(res.data || [])).catch(() => setFailed(true));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { items, failed, refresh };
}
