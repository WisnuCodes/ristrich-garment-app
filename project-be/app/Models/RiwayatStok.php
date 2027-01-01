<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * Satu perubahan jumlah stok. `jenis`: terima (pesanan diterima), batal (pesanan dibatalkan), atau ubah (diisi admin).
 */
class RiwayatStok extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'riwayat_stok';
    protected $guarded = [];
    protected $casts = ['perubahan' => 'integer', 'sisa' => 'integer', 'ukuran' => 'array'];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
