import TautanMulus from './TautanMulus';

/** Tautan ke rincian produk. Baju, harga, dan kain di elemen `data-produk` terdekat berpindah ke halaman rincian, begitu juga pilihannya. */
export default function TautanProduk({ item, bahan, warna, ...props }) {
  return (
    <TautanMulus to={`/layanan/${item.id}`} state={{ layanan: item, bahan, warna }} {...props}
      pasangan={(tautan) => {
        const kartu = tautan.closest('[data-produk]');
        return [
          { nama: 'produk-baju', asal: kartu?.querySelector('[data-baju]'), tujuan: `[data-baju-utama="${item.id}"]` },
          { nama: 'produk-kain', asal: kartu?.querySelector('[data-kain]'), tujuan: '[data-kain-utama]' },
          { nama: 'produk-harga', asal: kartu?.querySelector('[data-harga]'), tujuan: '[data-harga-utama]' },
        ];
      }} />
  );
}
