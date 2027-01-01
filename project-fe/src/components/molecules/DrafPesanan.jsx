import Button from '../atoms/Button';
import { IkonGantungan, IkonJarum, jenisProduk } from '../atoms/ikon';
import { calculateTotalPcs, waktuLalu } from '../../utils/formatters';
import { gayaKain } from './AdeganLacak';
import Busana from './Busana';
import { TepiJahit } from './LabelJahit';

const jam = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' });

/** Kartu isian yang belum dikirim. `dipakai`: isiannya sudah ada di formulir di bawahnya. */
export function KartuDraf({ draf, dipakai, fokus, onGanti }) {
  const jenis = jenisProduk(draf.kategori);
  const warna = [draf.warnaUtama, draf.warnaKombinasi].filter(Boolean).map((w) => w.hex).join(' ');
  const pcs = calculateTotalPcs(draf.ukuran);
  const rincian = [draf.kategori || 'Pakaian belum dipilih', pcs > 0 && `${pcs} pcs`, draf.berkas?.name].filter(Boolean).join(', ');
  return (
    <section aria-labelledby="draf-judul" className="draf" data-dipakai={dipakai || undefined} style={{ ...gayaKain(warna), '--jadi': 1 }}>
      <TepiJahit />
      <span aria-hidden="true" className="draf-baju">
        {jenis ? <Busana jenis={jenis} warna={warna} tahap={4} logo={false} gantungan viewBox="20 -8 360 408" /> : <IkonGantungan sx={{ fontSize: 40 }} />}
      </span>
      <div className="draf-teks">
        <h2 id="draf-judul" className="font-display text-xl font-bold leading-7 tracking-tight">{dipakai ? 'Isian terakhir Anda dilanjutkan' : 'Ada isian yang belum dikirim'}</h2>
        <p className="mt-0.5 text-[15px] leading-6 text-slate-800 [overflow-wrap:anywhere]">{rincian}</p>
        <p className="text-sm leading-6 text-slate-700">Diisi {waktuLalu(draf.waktu).toLowerCase()}.{!dipakai && ' Melanjutkannya mengganti isian di halaman ini.'}</p>
      </div>
      <Button variant={dipakai ? 'secondary' : 'primary'} autoFocus={fokus} onClick={onGanti}>{dipakai ? 'Mulai dari kosong' : 'Lanjutkan isian itu'}</Button>
    </section>
  );
}

/** Setiknya dijahit ulang setiap kali isian tersimpan. */
export function StatusDraf({ status }) {
  if (status?.gagal) {
    return <p role="alert" className="draf-status font-semibold text-rose-700">Isian tidak bisa disimpan di browser ini. Jangan tutup halaman sebelum pesanan dikirim.</p>;
  }
  return (
    <p className="draf-status">
      <span key={status?.waktu} aria-hidden="true" className="draf-setik" data-jahit={Boolean(status) || undefined}><i /><IkonJarum /></span>
      {status ? <span>Tersimpan di browser ini, pukul <span className="tabular-nums">{jam.format(status.waktu)}</span></span> : 'Isian disimpan otomatis di browser ini'}
    </p>
  );
}
