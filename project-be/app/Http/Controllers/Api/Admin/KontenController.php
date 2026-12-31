<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Konten\StorePortofolioRequest;
use App\Http\Resources\LayananResource;
use App\Http\Resources\PortofolioResource;
use App\Models\Layanan;
use App\Models\Portofolio;
use App\Models\StokBahan;
use App\Traits\ApiResponseTrait;
use App\Traits\FileUploadTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class KontenController extends Controller
{
    use ApiResponseTrait, FileUploadTrait;

    // ==========================================
    // PORTOFOLIO MANAGEMENT
    // ==========================================

    /**
     * Tambah data portofolio baru.
     */
    public function storePortofolio(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'judul'             => ['required', 'string', 'max:255'],
            'kategori'          => ['required', 'string', 'max:100'],
            'jumlah_produksi'   => ['required', 'integer', 'min:1'],
            'klien'             => ['nullable', 'string', 'max:255'],
            'teknik_identitas'  => ['nullable', 'string', 'max:255'],
            'bahan_terpakai'    => ['nullable', 'string', 'max:255'],
            'deskripsi_singkat' => ['required', 'string'],
            'gambar'            => ['required', 'image', 'max:5120'],
            'foto_desain'       => ['nullable', 'image', 'max:5120'],
        ]);

        $filePath = $this->uploadFile($request->file('gambar'), 'portofolio');

        $portofolio = Portofolio::create([
            'judul'             => $validated['judul'],
            'kategori'          => $validated['kategori'],
            'jumlah_produksi'   => $validated['jumlah_produksi'],
            'klien'             => $validated['klien'] ?? null,
            'teknik_identitas'  => $validated['teknik_identitas'] ?? 'Bordir Komputer Tajima',
            'bahan_terpakai'    => $validated['bahan_terpakai'] ?? null,
            'deskripsi_singkat' => $validated['deskripsi_singkat'],
            'gambar'            => $filePath,
            'foto_desain'       => $request->hasFile('foto_desain') ? $this->uploadFile($request->file('foto_desain'), 'portofolio') : null,
        ]);

        return $this->successResponse(
            new PortofolioResource($portofolio),
            'Portofolio hasil produksi berhasil ditambahkan.',
            201
        );
    }

    /**
     * Perbarui data portofolio.
     */
    public function updatePortofolio(Request $request, int $id): JsonResponse
    {
        $portofolio = Portofolio::find($id);

        if (!$portofolio) {
            return $this->errorResponse('Data portofolio tidak ditemukan.', 404);
        }

        $validated = $request->validate([
            'judul'             => ['sometimes', 'required', 'string', 'max:255'],
            'kategori'          => ['sometimes', 'required', 'string', 'max:100'],
            'jumlah_produksi'   => ['sometimes', 'required', 'integer', 'min:1'],
            'klien'             => ['nullable', 'string', 'max:255'],
            'teknik_identitas'  => ['nullable', 'string', 'max:255'],
            'bahan_terpakai'    => ['nullable', 'string', 'max:255'],
            'deskripsi_singkat' => ['sometimes', 'required', 'string'],
            'gambar'            => ['nullable', 'image', 'max:5120'],
            'foto_desain'       => ['nullable', 'image', 'max:5120'],
            'lepas_desain'      => ['sometimes', 'boolean'],
        ]);

        if ($request->hasFile('gambar')) {
            $this->deleteFile($portofolio->gambar);
            $validated['gambar'] = $this->uploadFile($request->file('gambar'), 'portofolio');
        }

        unset($validated['foto_desain']);
        if ($request->hasFile('foto_desain') || $request->boolean('lepas_desain')) {
            $this->deleteFile($portofolio->foto_desain);
            $validated['foto_desain'] = $request->hasFile('foto_desain') ? $this->uploadFile($request->file('foto_desain'), 'portofolio') : null;
        }

        $portofolio->update($validated);

        return $this->successResponse(
            new PortofolioResource($portofolio),
            'Data portofolio berhasil diperbarui.'
        );
    }

    /**
     * Hapus data portofolio.
     */
    public function destroyPortofolio(int $id): JsonResponse
    {
        $portofolio = Portofolio::find($id);

        if (!$portofolio) {
            return $this->errorResponse('Data portofolio tidak ditemukan.', 404);
        }

        $this->deleteFile($portofolio->gambar);
        $this->deleteFile($portofolio->foto_desain);
        $portofolio->delete();

        return $this->successResponse(null, 'Portofolio berhasil dihapus.');
    }

    // ==========================================
    // LAYANAN MANAGEMENT
    // ==========================================

    /**
     * Tambah data layanan konveksi baru.
     */
    public function storeLayanan(Request $request): JsonResponse
    {
        $validated = $this->dataLayanan($request);

        $filePath = $this->uploadFile($request->file('gambar'), 'layanan');

        $layanan = Layanan::create([...$validated, 'gambar' => $filePath]);
        $this->daftarkanStok($layanan);

        return $this->successResponse(
            new LayananResource($layanan),
            'Produk baru tersimpan.',
            201
        );
    }

    /**
     * Update data layanan konveksi.
     */
    public function updateLayanan(Request $request, int $id): JsonResponse
    {
        $layanan = Layanan::find($id);

        if (!$layanan) {
            return $this->errorResponse('Produk tidak ditemukan.', 404);
        }

        $validated = $this->dataLayanan($request, $layanan);

        unset($validated['gambar']);
        if ($request->hasFile('gambar')) {
            $this->deleteFile($layanan->gambar);
            $validated['gambar'] = $this->uploadFile($request->file('gambar'), 'layanan');
        }

        $layanan->update($validated);
        $this->daftarkanStok($layanan);

        return $this->successResponse(
            new LayananResource($layanan),
            'Produk diperbarui.'
        );
    }

    /**
     * Hapus data layanan konveksi.
     */
    public function destroyLayanan(int $id): JsonResponse
    {
        $layanan = Layanan::find($id);

        if (!$layanan) {
            return $this->errorResponse('Produk tidak ditemukan.', 404);
        }

        $this->deleteFile($layanan->gambar);
        $layanan->delete();

        return $this->successResponse(null, 'Produk dihapus.');
    }

    /**
     * Data produk yang sudah divalidasi. Saat mengubah, kolom yang tidak dikirim tidak disentuh.
     */
    private function dataLayanan(Request $request, ?Layanan $layanan = null): array
    {
        // Formulir memakai multipart karena ada foto, jadi daftar dikirim sebagai JSON.
        foreach (['bahan', 'tambahan'] as $kolom) {
            if (is_string($request->input($kolom))) {
                $request->merge([$kolom => json_decode($request->input($kolom), true)]);
            }
        }

        $wajib = $layanan ? ['sometimes', 'required'] : ['required'];
        $data = $request->validate([
            'nama_layanan'      => [...$wajib, 'string', 'max:100', Rule::unique('layanan')->ignore($layanan)],
            'deskripsi'         => [...$wajib, 'string'],
            'harga_dasar'       => [...$wajib, 'integer', 'min:1', 'max:100000000'],
            'bahan'             => [...$wajib, 'array', 'list', 'min:1', 'max:20'],
            'bahan.*.nama'      => ['required', 'string', 'max:100', 'distinct:ignore_case'],
            'bahan.*.selisih'   => ['required', 'integer', 'min:0', 'max:100000000'],
            'tambahan'          => ['sometimes', 'array', 'list'],
            'tambahan.*'        => [Rule::in(Layanan::TAMBAHAN)],
            'minimal_order'     => ['sometimes', 'required', 'integer', 'min:1'],
            'estimasi_hari'     => ['sometimes', 'required', 'integer', 'min:1', 'max:365'],
            'standar_mesin'     => ['nullable', 'string', 'max:255'],
            'toleransi_qc'      => ['nullable', 'string', 'max:255'],
            'gambar'            => [$layanan ? 'nullable' : 'required', 'image', 'max:5120'],
        ], [
            'nama_layanan.required'   => 'Nama produk wajib diisi.',
            'nama_layanan.unique'     => 'Produk dengan nama ini sudah ada.',
            'nama_layanan.max'        => 'Nama produk maksimal 100 karakter.',
            'deskripsi.required'      => 'Deskripsi produk wajib diisi.',
            'harga_dasar.*'           => 'Isi harga dasar dengan angka, minimal Rp 1.',
            'bahan.*.nama.required'   => 'Isi nama bahannya, atau hapus baris yang kosong.',
            'bahan.*.nama.distinct'   => 'Ada bahan yang ditulis dua kali.',
            'bahan.*.nama.max'        => 'Nama bahan maksimal 100 karakter.',
            'bahan.*.selisih.*'       => 'Isi selisih harga dengan angka, atau 0 jika sama dengan harga dasar.',
            'bahan.*'                 => 'Isi 1 sampai 20 bahan.',
            'minimal_order.*'         => 'Isi minimal order dengan angka, minimal 1 pcs.',
            'estimasi_hari.*'         => 'Isi lama pengerjaan 1 sampai 365 hari kerja.',
            'gambar.required'         => 'Foto produk wajib diunggah.',
            'gambar.image'            => 'Foto produk harus berupa gambar.',
            'gambar.max'              => 'Foto produk maksimal 5 MB.',
        ]);

        if (isset($data['bahan'])) {
            $data['bahan_rekomendasi'] = Str::limit(implode(', ', array_column($data['bahan'], 'nama')), 250);
        }

        return $data;
    }

    /**
     * Bahan baru langsung muncul di halaman stok dengan jumlah belum diatur.
     */
    private function daftarkanStok(Layanan $layanan): void
    {
        StokBahan::insertOrIgnore(array_map(
            fn (array $bahan) => ['nama' => $bahan['nama']], $layanan->bahan ?? []
        ));
    }
}
