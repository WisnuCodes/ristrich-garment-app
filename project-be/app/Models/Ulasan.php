<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Ulasan extends Model
{
    protected $table = 'ulasan';

    protected $fillable = ['nilai', 'isi', 'nama_tampil', 'balasan', 'tampil'];

    protected $casts = ['nilai' => 'integer', 'tampil' => 'boolean'];

    public function pemesanan(): BelongsTo
    {
        return $this->belongsTo(Pemesanan::class);
    }
}
