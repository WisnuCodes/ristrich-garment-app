<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Layanan extends Model
{
    /**
     * Pilihan tambahan di formulir pesan. Harga dan labelnya ada di
     * project-fe/src/constants/orderOptions.js, idnya harus sama.
     */
    public const TAMBAHAN = ['lengan_panjang', 'furing', 'scotchlite', 'saku_tambahan', 'kancing_logo'];

    use HasFactory;

    protected $table = 'layanan';

    protected $fillable = [
        'nama_layanan',
        'deskripsi',
        'harga_dasar',
        'bahan',
        'tambahan',
        'bahan_rekomendasi',
        'minimal_order',
        'estimasi_hari',
        'standar_mesin',
        'toleransi_qc',
        'gambar',
    ];

    protected $casts = [
        'harga_dasar' => 'integer',
        'bahan'       => 'array',
        'tambahan'    => 'array',
    ];

    protected $appends = ['gambar_url'];

    public function getGambarUrlAttribute(): ?string
    {
        if (!$this->gambar) {
            return null;
        }

        if (str_starts_with($this->gambar, 'http://') || str_starts_with($this->gambar, 'https://')) {
            return $this->gambar;
        }

        return asset('storage/' . ltrim($this->gambar, '/'));
    }
}
