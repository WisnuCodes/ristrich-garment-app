<?php

namespace App\Http\Controllers;

use App\Models\Layanan;
use App\Models\Portofolio;
use Illuminate\Contracts\View\View;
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
}
