import TautanMulus from './TautanMulus';

/** Tautan ke detail portofolio. Foto di elemen `data-kartu-foto` terdekat membesar menjadi foto halaman detail. */
export default function TautanPortofolio({ item, ...props }) {
  return (
    <TautanMulus to={`/portofolio/${item.id}`} state={{ portofolio: item }} {...props}
      pasangan={(tautan) => [
        { nama: 'foto-portofolio', asal: tautan.closest('[data-kartu-foto]')?.querySelector('img'), tujuan: `[data-foto-utama="${item.id}"]` },
      ]} />
  );
}
