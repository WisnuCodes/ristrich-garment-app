# Kemeja 3D di halaman produk

Gambar di `project-fe/public/kemeja` dirender dari model Blender di folder ini. Situsnya sendiri tidak memakai pustaka 3D.

Yang dibutuhkan: Python 3.13 64-bit, kartu grafis NVIDIA, serta `Poppins-Bold.ttf` dari Google Fonts di folder ini.

```
python -m venv v
v/Scripts/pip install bpy==5.2.6 pillow --extra-index-url https://download.blender.org/pypi/
v/Scripts/python sim.py                          # jahit dan jatuhkan kainnya, hasilnya sim.blend
v/Scripts/python detail.py                       # kerah, saku, jahitan, bordir, hasilnya kemeja.blend
v/Scripts/python lapis.py semua "range(72)" akhir  # render 7 lapisan x 72 sudut, sekitar 3 menit
v/Scripts/python kemas.py akhir ../../project-fe/public/kemeja
```

- `kain` dan `benang` abu-abu. Warnanya diberikan di browser oleh `src/utils/lukisKemeja.js`.
- Tiap letak bordir punya lapisan sendiri. Kotak potongannya dicatat di `letak.json`.
- Logo perisai dan tulisan "NAMA TIM" hanya contoh, diubah di `detail.py`.
- Jangan ikut commit `v/`, `akhir/`, dan berkas `.blend`.
