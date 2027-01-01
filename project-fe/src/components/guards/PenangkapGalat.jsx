import { Component, useEffect } from 'react';
import Button from '../atoms/Button';
import Inisial from '../atoms/Inisial';
import HalamanGalat from '../organisms/HalamanGalat';

const muatUlang = () => window.location.reload();
const gagalUnduh = (galat) => /dynamically imported module|module script failed|preload CSS/i.test(galat?.message);

/** Berdiri sendiri tanpa navbar dan data, karena bagian itu bisa jadi yang rusak. */
function Layar({ galat }) {
  const putus = gagalUnduh(galat);

  useEffect(() => {
    document.title = `${putus ? 'Halaman belum terunduh' : 'Halaman gagal ditampilkan'} | CV Ristrich Garment`;
    if (!putus) return undefined;
    window.addEventListener('online', muatUlang);
    return () => window.removeEventListener('online', muatUlang);
  }, [putus]);

  return (
    <main className="galat-lepas">
      <a href="/" className="flex min-h-11 w-full items-center gap-3 rounded-lg font-display font-bold tracking-tight"><Inisial /> Ristrich Garment</a>
      <HalamanGalat
        kode={putus ? 'putus' : '500'}
        judul={putus ? 'Halaman belum terunduh' : 'Halaman ini gagal ditampilkan'}
        aksi={<>
          <Button size="lg" onClick={muatUlang}>Muat ulang</Button>
          <Button component="a" href="/" size="lg" variant="secondary">Ke beranda</Button>
        </>}
      >
        {putus
          ? 'Internet terputus saat halaman ini diambil, atau situsnya baru saja diperbarui. Periksa koneksi, lalu muat ulang.'
          : 'Kesalahannya ada di situs kami, bukan di perangkat Anda. Muat ulang biasanya cukup. Pesanan yang sudah terkirim tidak terpengaruh.'}
      </HalamanGalat>
    </main>
  );
}

/** Menangkap galat saat halaman digambar, yang tanpa ini berakhir sebagai layar putih. Pindah alamat mencoba lagi. */
export default class PenangkapGalat extends Component {
  state = { galat: null, alamat: this.props.alamat };

  static getDerivedStateFromError(galat) {
    return { galat };
  }

  static getDerivedStateFromProps({ alamat }, lama) {
    return alamat === lama.alamat ? null : { alamat, galat: null };
  }

  render() {
    return this.state.galat ? <Layar galat={this.state.galat} /> : this.props.children;
  }
}
