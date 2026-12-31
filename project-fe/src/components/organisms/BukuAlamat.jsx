import { useEffect, useState } from 'react';
import Button from '../atoms/Button';
import Input from '../atoms/Input';
import Spinner from '../atoms/Spinner';
import Textarea from '../atoms/Textarea';
import ModalConfirm from '../molecules/ModalConfirm';
import Pemberitahuan from '../molecules/Pemberitahuan';
import { alamatService } from '../../services/alamatService';
import { useAuthStore } from '../../stores/authStore';
import { bacaGalat } from '../../utils/formatters';

function FormAlamat({ awal, pertama, onBatal, onSaved }) {
  const [form, setForm] = useState(awal);
  const [proses, setProses] = useState(false);
  const [galat, setGalat] = useState({});
  const isian = (name) => ({
    name, id: `alamat-${name}`, value: form[name], error: galat[name], required: true,
    onChange: (e) => setForm({ ...form, [name]: e.target.value }),
  });

  const simpan = async (e) => {
    e.preventDefault();
    setProses(true);
    try {
      onSaved(await alamatService.simpan(form));
    } catch (err) {
      setGalat(bacaGalat(err));
      setProses(false);
    }
  };

  return (
    <form onSubmit={simpan} className="space-y-4 rounded-xl border border-slate-300 bg-white p-4 sm:p-5">
      <h3 className="font-bold text-slate-900">{awal.id ? 'Ubah alamat' : 'Alamat baru'}</h3>
      <Input label="Nama alamat" placeholder="Contoh: Kantor, Rumah, Gudang" maxLength={30} autoFocus {...isian('label')} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Nama penerima" autoComplete="name" maxLength={100} {...isian('nama_penerima')} />
        <Input label="Nomor telepon" type="tel" autoComplete="tel" maxLength={20} {...isian('telepon')} />
      </div>
      <Textarea label="Alamat lengkap" rows={3} maxLength={500} autoComplete="street-address"
        placeholder="Jalan, nomor, kelurahan, kecamatan, kota, kode pos" {...isian('alamat')} />
      {!pertama && !awal.utama && (
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-slate-800">
          <input type="checkbox" className="h-4 w-4 accent-slate-900" checked={form.utama} onChange={(e) => setForm({ ...form, utama: e.target.checked })} />
          Jadikan alamat utama
        </label>
      )}
      <Pemberitahuan>{galat.umum}</Pemberitahuan>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="lg" loading={proses}>Simpan alamat</Button>
        <Button variant="secondary" size="lg" onClick={onBatal} disabled={proses}>Batal</Button>
      </div>
    </form>
  );
}

/** Daftar alamat pengiriman di halaman Akun Saya. */
export default function BukuAlamat() {
  const user = useAuthStore((s) => s.user);
  const [daftar, setDaftar] = useState(null);
  const [buka, setBuka] = useState(null);
  const [hapus, setHapus] = useState(null);
  const [status, setStatus] = useState({});

  const muat = () => {
    setStatus({});
    alamatService.daftar().then((res) => setDaftar(res.data)).catch((err) => setStatus({ gagal: bacaGalat(err).umum }));
  };
  useEffect(muat, []);

  const terima = (res) => {
    setDaftar(res.data);
    setBuka(null);
    setHapus(null);
    setStatus({ sukses: res.message });
  };
  const jalankan = (janji) => janji.then(terima).catch((err) => {
    setHapus(null);
    setStatus({ gagal: Object.values(bacaGalat(err))[0] });
  });

  return (
    <section className="grid gap-5 border-t border-slate-200 py-8 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] md:gap-10">
      <div>
        <h2 className="font-display text-lg font-bold text-slate-900">Alamat pengiriman</h2>
        <p className="mt-1 text-sm leading-relaxed text-slate-600">Tinggal dipilih saat memesan. Mengubahnya tidak mengubah pesanan yang sudah masuk.</p>
      </div>
      <div className="max-w-2xl space-y-3">
        {!daftar && !status.gagal && <Spinner label="Memuat alamat..." />}
        {!daftar && status.gagal && <Button variant="secondary" size="lg" onClick={muat}>Muat ulang</Button>}
        {daftar?.length === 0 && !buka && <p className="text-sm text-slate-600">Belum ada alamat tersimpan.</p>}
        {daftar?.map((a) => buka?.id === a.id ? (
          <FormAlamat key={a.id} awal={a} onBatal={() => setBuka(null)} onSaved={terima} />
        ) : (
          <article key={a.id} className="rounded-xl border border-slate-200 bg-white p-4 text-sm sm:p-5">
            <h3 className="flex flex-wrap items-center gap-x-2 font-bold text-slate-900">
              {a.label}
              {a.utama && <span className="rounded border border-slate-900 px-1.5 text-xs font-semibold leading-5">Utama</span>}
            </h3>
            <p className="mt-1.5 text-slate-800">{a.nama_penerima}, <span className="tabular-nums">{a.telepon}</span></p>
            <p className="mt-0.5 whitespace-pre-line leading-relaxed text-slate-600 [overflow-wrap:anywhere]">{a.alamat}</p>
            <div className="mt-2 flex flex-wrap gap-x-5">
              {[['Ubah', () => setBuka(a)], !a.utama && ['Jadikan utama', () => jalankan(alamatService.simpan({ ...a, utama: true }))], ['Hapus', () => setHapus(a)]]
                .filter(Boolean).map(([label, aksi]) => (
                  <button key={label} type="button" onClick={aksi}
                    className={`min-h-11 font-semibold underline-offset-4 hover:underline ${label === 'Hapus' ? 'text-rose-800' : 'text-slate-900'}`}>
                    {label}<span className="sr-only"> {a.label}</span>
                  </button>
                ))}
            </div>
          </article>
        ))}
        {buka && !buka.id && <FormAlamat awal={buka} pertama={daftar.length === 0} onBatal={() => setBuka(null)} onSaved={terima} />}
        <Pemberitahuan sukses>{status.sukses}</Pemberitahuan>
        <Pemberitahuan>{status.gagal}</Pemberitahuan>
        {daftar && !buka && (
          <Button variant="secondary" size="lg" disabled={daftar.length >= 10}
            onClick={() => { setStatus({}); setBuka({ label: '', nama_penerima: user.name, telepon: user.phone_number || '', alamat: '', utama: false }); }}>
            {daftar.length >= 10 ? 'Sudah 10 alamat, hapus satu dulu' : 'Tambah alamat'}
          </Button>
        )}
      </div>
      {hapus && (
        <ModalConfirm open title={`Hapus alamat ${hapus.label}?`} message="Pesanan yang sudah memakai alamat ini tidak berubah."
          confirmText="Hapus alamat" confirmVariant="danger" onClose={() => setHapus(null)} onConfirm={() => jalankan(alamatService.hapus(hapus.id))} />
      )}
    </section>
  );
}
