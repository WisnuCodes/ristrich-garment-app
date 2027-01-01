import { jenisProduk } from '../atoms/ikon';
import { gayaKain } from './AdeganLacak';
import Busana from './Busana';

/** Baju dari pesanan yang diklaim. Sobekannya ditambal saat klaim disetujui dan terjahit penuh saat selesai. Letaknya lambang, bukan letak cacatnya. */
export default function BajuTambal({ kategori, warna, status, gantungan, className = '' }) {
  return (
    <span aria-hidden="true" data-status={status} className={`baju-tambal ${className}`} style={gayaKain(warna)}>
      <Busana jenis={jenisProduk(kategori) || 'kaos'} warna={warna} logo={false} gantungan={gantungan} viewBox={gantungan ? '20 -12 360 412' : '30 24 340 372'}>
        <path className="tambal-sobek" d="M186 222 206 238 203 248 222 258 217 268 233 280 226 290 232 316 214 303 211 293 194 288 196 276 180 266 187 254 178 244Z" />
        <g className="tambal-kain">
          <rect x="156" y="224" width="98" height="98" rx="4" transform="rotate(-6 205 273)" />
          <rect className="tambal-jahit" x="165" y="233" width="80" height="80" rx="2" transform="rotate(-6 205 273)" />
        </g>
      </Busana>
    </span>
  );
}
