import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import useMediaQuery from '@mui/material/useMediaQuery';
import AdminButton from '../../components/atoms/AdminButton';
import { IkonFoto, IkonHapus, IkonPanahKiri, IkonTambah, IkonUbah } from '../../components/atoms/ikon';
import BandingDesain from '../../components/molecules/BandingDesain';
import { TepiJahit } from '../../components/molecules/LabelJahit';
import ModalConfirm from '../../components/molecules/ModalConfirm';
import TabSaring from '../../components/molecules/TabSaring';
import Tenunan, { anyamanKain } from '../../components/molecules/Tenunan';
import PortofolioDialog from '../../components/organisms/PortofolioDialog';
import ProdukDialog from '../../components/organisms/ProdukDialog';
import AdminLayout from '../../components/templates/AdminLayout';
import { formatRupiah, tambahanProduk } from '../../constants/orderOptions';
import { catalogService } from '../../services/trackingService';
import { beriTahu } from '../../stores/kabarStore';
import { formatNumber } from '../../utils/formatters';

const JENIS = {
  portofolio: { kata: 'portofolio', alamat: '/portofolio', nama: (p) => p.judul, ket: (p) => `${p.kategori}, ${formatNumber(p.jumlah_produksi)} pcs`, hapus: (id) => catalogService.deletePortofolio(id), kosong: 'Foto hasil produksi yang Anda tambahkan tampil di halaman Portofolio dan beranda.' },
  produk: { kata: 'produk', alamat: '/layanan', nama: (p) => p.nama_layanan, ket: (p) => (p.harga_dasar ? `${formatRupiah(p.harga_dasar)} per pcs` : 'Harga belum diisi'), hapus: (id) => catalogService.deleteLayanan(id), kosong: 'Produk yang Anda tambahkan langsung bisa dipilih pelanggan di formulir pesanan.' },
};

function Foto({ src, alt }) {
  const [rusak, setRusak] = useState(false);
  if (!src || rusak) return <span className="konten-rusak"><IkonFoto aria-hidden="true" sx={{ fontSize: 28 }} /><span>{src ? 'Foto gagal dimuat' : 'Belum ada foto'}</span></span>;
  return <img src={src} alt={alt} loading="lazy" onError={() => setRusak(true)} />;
}

const Baris = ({ nama, children }) => <div><dt>{nama}</dt><dd>{children || <span className="font-normal text-slate-600">Belum diisi</span>}</dd></div>;

function Panggung({ label, children }) {
  return (
    <div className="konten-panggung">
      <div className="konten-foto">{children}</div>
      <p className="konten-label"><TepiJahit />{label}</p>
    </div>
  );
}

function IsiPortofolio({ item }) {
  return (
    <div className="konten-susun">
      <Panggung label={`${formatNumber(item.jumlah_produksi)} pcs`}>
        {item.foto_desain_url ? <BandingDesain desain={item.foto_desain_url} hasil={item.gambar_url} judul={item.judul} /> : <Foto key={item.gambar_url} src={item.gambar_url} alt={item.judul} />}
      </Panggung>
      <div className="konten-teks">
        <p className="text-sm font-semibold text-slate-600">{item.kategori}</p>
        <h2 className="mt-1 text-3xl font-bold leading-tight tracking-tight [overflow-wrap:anywhere]">{item.judul}</h2>
        <p className="mt-3 max-w-prose whitespace-pre-line text-base leading-7 text-slate-800 [overflow-wrap:anywhere]">{item.deskripsi_singkat}</p>
        <dl className="konten-data">
          <Baris nama="Klien">{item.klien}</Baris>
          <Baris nama="Bahan">{item.bahan_terpakai}</Baris>
          <Baris nama="Pengerjaan logo">{item.teknik_identitas}</Baris>
          <Baris nama="Gambar desain">{item.foto_desain_url && 'Ada, bisa digeser pengunjung'}</Baris>
        </dl>
      </div>
    </div>
  );
}

function IsiProduk({ item }) {
  const tambahan = tambahanProduk(item);
  return (
    <div className="konten-susun">
      <Panggung label={item.harga_dasar ? formatRupiah(item.harga_dasar) : 'Harga belum diisi'}>
        <Foto key={item.gambar_url} src={item.gambar_url} alt={item.nama_layanan} />
      </Panggung>
      <div className="konten-teks">
        <h2 className="text-3xl font-bold leading-tight tracking-tight [overflow-wrap:anywhere]">{item.nama_layanan}</h2>
        <p className="mt-3 max-w-prose whitespace-pre-line text-base leading-7 text-slate-800 [overflow-wrap:anywhere]">{item.deskripsi}</p>
        <dl className="konten-data">
          <Baris nama="Minimal order">{formatNumber(item.minimal_order)} pcs</Baris>
          <Baris nama="Pengerjaan">{item.estimasi_hari} hari kerja</Baris>
          <Baris nama="Mesin">{item.standar_mesin}</Baris>
          <Baris nama="Toleransi ukuran">{item.toleransi_qc}</Baris>
          <Baris nama="Pilihan tambahan">{tambahan.map((t) => t.label).join(', ')}</Baris>
        </dl>
      </div>
      <section aria-labelledby="konten-bahan" className="konten-bahan">
        <h3 id="konten-bahan" className="text-base font-bold">{item.bahan.length} bahan dan harga per pcs</h3>
        <ul>
          {item.bahan.map((b, i) => (
            <li key={b.nama} style={{ '--i': i }}>
              <Tenunan anyaman={anyamanKain(b.nama)} warna="#1e3a5f" className="konten-kain" />
              <span className="mt-2 block text-sm font-semibold leading-5 [overflow-wrap:anywhere]">{b.nama}</span>
              <span className="block text-sm text-slate-700">{formatRupiah(item.harga_dasar + b.selisih)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function KontenPage() {
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'produk' ? 'produk' : 'portofolio';
  const buka = Number(params.get('buka')) || null;
  const lebar = useMediaQuery('(min-width: 1024px)', { noSsr: true });
  const [data, setData] = useState(null);
  const [gagal, setGagal] = useState(false);
  const [isian, setIsian] = useState(null);
  const [hapus, setHapus] = useState(null);
  const [menghapus, setMenghapus] = useState(false);

  const muat = useCallback(async () => {
    try {
      const [portofolio, produk] = await Promise.all([catalogService.getPortofolio(), catalogService.getLayanan()]);
      setData({ portofolio: portofolio.data || [], produk: produk.data || [] });
      setGagal(false);
    } catch {
      setGagal(true);
    }
  }, []);
  useEffect(() => { muat(); }, [muat]);

  const jenis = JENIS[tab];
  const daftar = data?.[tab];
  const dipilih = daftar?.find((d) => d.id === buka);
  const item = dipilih || (lebar ? daftar?.[0] : null);
  const alamat = (id) => `/admin/konten?tab=${tab}&buka=${id}`;

  const tersimpan = async (baru) => {
    setIsian(null);
    beriTahu(`${tab === 'produk' ? 'Produk' : 'Portofolio'} disimpan.`);
    await muat();
    if (baru?.id) setParams({ tab, buka: baru.id }, { replace: true });
  };

  const jalankanHapus = async () => {
    setMenghapus(true);
    try {
      await jenis.hapus(hapus.id);
      beriTahu(`${jenis.nama(hapus)} dihapus.`);
      setParams({ tab }, { replace: true });
      await muat();
    } catch {
      beriTahu(`${jenis.nama(hapus)} gagal dihapus.`, true);
    }
    setMenghapus(false);
    setHapus(null);
  };

  const Dialog = tab === 'produk' ? ProdukDialog : PortofolioDialog;
  const Isi = tab === 'produk' ? IsiProduk : IsiPortofolio;

  return (
    <AdminLayout activeTab="konten" title="Konten situs">
      <div className="klaim konten" data-terbuka={dipilih ? true : undefined}>
        <header className="klaim-kepala">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Konten situs</h1>
              <p className="mt-1 text-base text-slate-700">Perubahan langsung tampil untuk pengunjung.</p>
            </div>
            <AdminButton variant="primary" onClick={() => setIsian({})}><IkonTambah />Tambah {jenis.kata}</AdminButton>
          </div>
          <div className="mt-2">
            <TabSaring label="Jenis konten" aktif={tab} onPilih={(t) => setParams({ tab: t }, { replace: true })}
              tab={[['portofolio', 'Portofolio'], ['produk', 'Produk']].map(([nilai, nama]) => ({ nilai, nama, jumlah: data?.[nilai].length }))} />
          </div>
        </header>

        {gagal && <p role="alert" className="flex flex-wrap items-center gap-3 p-6 text-sm text-rose-800">Konten gagal dimuat. Periksa koneksi. <AdminButton compact onClick={muat}>Coba lagi</AdminButton></p>}
        {!data && !gagal && <div role="status" className="klaim-tunggu"><span className="sr-only">Memuat konten...</span><i /><i /><i /></div>}

        {daftar?.length === 0 && (
          <div className="konten-kosong">
            <h2 className="text-3xl font-bold tracking-tight">Belum ada {jenis.kata}</h2>
            <p className="mt-2 max-w-prose text-base leading-7 text-slate-700">{jenis.kosong}</p>
          </div>
        )}

        {daftar?.length > 0 && (
          <div className="klaim-meja">
            <section aria-label={`Daftar ${jenis.kata}`} className="klaim-sisi">
              <ul key={tab} className="konten-daftar">
                {daftar.map((d, i) => (
                  <li key={d.id} style={{ '--i': i }}>
                    <Link to={alamat(d.id)} replace={lebar} aria-current={d.id === item?.id ? 'true' : undefined} className="konten-kartu">
                      <span className="konten-kecil"><Foto key={d.gambar_url} src={d.gambar_url} alt="" /></span>
                      <span className="line-clamp-2 text-sm font-semibold leading-5 [overflow-wrap:anywhere]">{jenis.nama(d)}</span>
                      <span className="konten-ket">{jenis.ket(d)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <section aria-label={`Rincian ${jenis.kata}`} className="klaim-ruang">
              {dipilih && <Link to={`/admin/konten?tab=${tab}`} className="klaim-kembali"><IkonPanahKiri /> Semua {jenis.kata}</Link>}
              {item && (
                <>
                  <div key={`${tab}-${item.id}`} className="klaim-isi"><Isi item={item} /></div>
                  <div className="klaim-putusan">
                    <Link to={`${jenis.alamat}/${item.id}`} className="mr-auto flex min-h-11 items-center text-sm font-semibold text-slate-950 underline decoration-slate-400 underline-offset-4 hover:decoration-slate-950">Lihat di situs</Link>
                    <AdminButton variant="danger" onClick={() => setHapus(item)}><IkonHapus />Hapus</AdminButton>
                    <AdminButton variant="primary" onClick={() => setIsian(item)}><IkonUbah />Ubah {jenis.kata}</AdminButton>
                  </div>
                </>
              )}
            </section>
          </div>
        )}
      </div>

      {isian && <Dialog {...{ [tab]: isian }} onClose={() => setIsian(null)} onSaved={tersimpan} />}
      {hapus && (
        <ModalConfirm open title={`Hapus ${jenis.kata} ini?`} message={`${jenis.nama(hapus)} dan fotonya dihapus dari situs. Tidak bisa dikembalikan.`}
          confirmText={`Hapus ${jenis.kata}`} confirmVariant="danger" loading={menghapus} onClose={() => !menghapus && setHapus(null)} onConfirm={jalankanHapus} />
      )}
    </AdminLayout>
  );
}
