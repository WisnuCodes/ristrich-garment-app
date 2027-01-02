# Model 3D di halaman produk

Gambar di `project-fe/public/putar/<jenis>` dirender dari model Blender di folder ini. Situsnya sendiri tidak memakai pustaka 3D.

Yang dibutuhkan: Python 3.13 64-bit, kartu grafis NVIDIA, serta `Poppins-Bold.ttf` dari Google Fonts di folder ini.

```
python -m venv v
v/Scripts/pip install bpy==5.2.6 pillow --extra-index-url https://download.blender.org/pypi/
v/Scripts/python sim.py dasar                 # jahit dan jatuhkan kainnya, hasilnya sim-dasar.blend
v/Scripts/python detail.py polo               # kerah, saku, jahitan, bordir, hasilnya polo.blend
v/Scripts/python lapis.py semua "range(72)" akhir-polo polo
v/Scripts/python kemas.py akhir-polo ../../project-fe/public/putar/polo
```

- Potongan untuk `sim.py`: `dasar` (kemeja, kaos, polo), `jersey`, `rompi`, `jaket`.
- Jenis untuk `detail.py`: `kemeja`, `kaos`, `polo`, `jersey`, `jaket`, `rompi`. Jenis baru didaftarkan di `MODEL_3D` pada `ProdukPutar.jsx`.
- `kain` dan `benang` abu-abu. Warnanya diberikan di browser oleh `src/utils/lukisPutar.js`. `tetap` tidak diwarnai.
- Tiap letak bordir punya lapisan sendiri. Kotak potongannya dicatat di `letak.json`.
- Logo perisai, "NAMA TIM", dan nomor 10 hanya contoh, diubah di `detail.py`.
