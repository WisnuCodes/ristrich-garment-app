import { gayaKain } from './AdeganLacak';
import { TepiJahit } from './LabelJahit';
import Tenunan, { anyamanKain } from './Tenunan';

/** Bentangan kain pesanan dengan label di atasnya. Jahitan labelnya terisi sebanyak --jadi milik induknya. */
export default function KainBerlabel({ bahan, warna, children }) {
  return (
    <div className="ulas-kain" style={gayaKain(warna)}>
      <Tenunan anyaman={anyamanKain(bahan)} className="ulas-tenun" />
      <div className="ulas-label"><TepiJahit />{children}</div>
    </div>
  );
}
