<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PesanChat extends Model
{
    protected $table = 'pesan_chat';

    protected $fillable = ['pelanggan_id', 'pengirim_id', 'dari_admin', 'isi', 'foto', 'dibaca_pada'];

    protected $casts = ['dari_admin' => 'boolean', 'dibaca_pada' => 'datetime'];

    public function pelanggan(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pelanggan_id');
    }

    public function pengirim(): BelongsTo
    {
        return $this->belongsTo(User::class, 'pengirim_id');
    }

    /**
     * Pesan dari pihak lawan yang belum dibuka oleh pengguna ini.
     */
    public static function belumDibaca(User $user)
    {
        return self::whereNull('dibaca_pada')
            ->where('dari_admin', !$user->isAdmin())
            ->when(!$user->isAdmin(), fn ($q) => $q->where('pelanggan_id', $user->id));
    }
}
