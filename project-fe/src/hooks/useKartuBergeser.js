import { useLayoutEffect, useRef } from 'react';

const HALUS = 'cubic-bezier(0.16, 1, 0.3, 1)';

/** Kartu yang masih tampil bergeser ke tempat barunya, kartu baru muncul di tempat. Pasang ref-nya di wadah kartu. */
export function useKartuBergeser(items) {
  const wadah = useRef(null);
  const lama = useRef(null);
  const kunci = items.map((item) => item.id).join();

  useLayoutEffect(() => {
    const el = wadah.current;
    const sebelum = lama.current;
    lama.current = el && {
      lebar: el.offsetWidth,
      posisi: new Map(items.map((item, i) => [item.id, [el.children[i].offsetLeft, el.children[i].offsetTop]])),
    };
    if (!el || sebelum?.lebar !== el.offsetWidth || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    items.forEach((item, i) => {
      const [x, y] = lama.current.posisi.get(item.id);
      const asal = sebelum.posisi.get(item.id);
      if (!asal) {
        el.children[i].animate([{ opacity: 0, transform: 'scale(0.96)' }, {}], { duration: 260, easing: HALUS });
      } else if (asal[0] !== x || asal[1] !== y) {
        el.children[i].animate([{ transform: `translate(${asal[0] - x}px, ${asal[1] - y}px)` }, {}], { duration: 420, easing: HALUS });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kunci]);

  return wadah;
}
