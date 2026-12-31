<?php

namespace App\Http\Controllers;

use App\Models\Layanan;
use App\Models\Portofolio;
use Illuminate\Contracts\View\View;
use Illuminate\Http\Response;
use Illuminate\Support\Str;

class TautanController extends Controller
{
    /**
     * Halaman antara untuk tautan yang dibagikan. Aplikasi chat membaca judul dan fotonya
     * dari sini, sedangkan pengunjung diteruskan ke halaman aslinya.
     */
    public function bagikan(string $jenis, int $id): View
    {
        $data = $jenis === 'produk' ? Layanan::findOrFail($id) : Portofolio::findOrFail($id);

        return view('bagikan', [
            'judul'     => $data->nama_layanan ?? $data->judul,
            'deskripsi' => Str::limit(Str::squish($data->deskripsi ?? $data->deskripsi_singkat), 180),
            'gambar'    => $data->gambar_url,
            'tujuan'    => config('workshop.url_situs') . ($jenis === 'produk' ? '/layanan/' : '/portofolio/') . $id,
        ]);
    }

    /**
     * Daftar halaman publik untuk mesin pencari. Alamatnya disebut di robots.txt situs.
     */
    public function petaSitus(): Response
    {
        $situs = config('workshop.url_situs');
        $halaman = collect(['/', '/layanan', '/portofolio', '/ulasan', '/profil', '/pesan', '/lacak', '/syarat-layanan', '/kebijakan-privasi'])
            ->map(fn ($alamat) => ['url' => $situs . $alamat, 'diubah' => null]);

        foreach (['/layanan/' => Layanan::class, '/portofolio/' => Portofolio::class] as $awalan => $model) {
            $halaman->push(...$model::orderBy('id')->get(['id', 'updated_at'])->map(fn ($data) => [
                'url'    => $situs . $awalan . $data->id,
                'diubah' => $data->updated_at?->toAtomString(),
            ]));
        }

        return response()->view('peta-situs', ['halaman' => $halaman])->header('Content-Type', 'application/xml');
    }
}
