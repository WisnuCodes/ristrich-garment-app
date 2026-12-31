<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Portofolio extends Model
{
    use HasFactory;

    protected $table = 'portofolio';

    protected $fillable = [
        'judul',
        'kategori',
        'jumlah_produksi',
        'klien',
        'teknik_identitas',
        'bahan_terpakai',
        'deskripsi_singkat',
        'gambar',
        'foto_desain',
    ];

    protected $casts = [
        'jumlah_produksi' => 'integer',
    ];

    protected $appends = ['gambar_url'];

    public function getGambarUrlAttribute(): ?string
    {
        return self::alamatFoto($this->gambar);
    }

    public function getFotoDesainUrlAttribute(): ?string
    {
        return self::alamatFoto($this->foto_desain);
    }

    private static function alamatFoto(?string $berkas): ?string
    {
        if (!$berkas || str_starts_with($berkas, 'http://') || str_starts_with($berkas, 'https://')) {
            return $berkas ?: null;
        }

        return asset('storage/' . ltrim($berkas, '/'));
    }
}
