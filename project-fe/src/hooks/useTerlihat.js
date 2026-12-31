import { useEffect, useRef, useState } from 'react';

/** `[ref, terlihat]`. Sekali elemennya masuk layar, `terlihat` tetap true. */
export function useTerlihat(batas = 0.35) {
  const ref = useRef(null);
  const [terlihat, setTerlihat] = useState(false);

  useEffect(() => {
    const amati = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setTerlihat(true);
      amati.disconnect();
    }, { threshold: batas });
    amati.observe(ref.current);
    return () => amati.disconnect();
  }, [batas]);

  return [ref, terlihat];
}
