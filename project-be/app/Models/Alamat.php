<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Alamat extends Model
{
    public const MAKS = 10;

    protected $table = 'alamat';
    protected $fillable = ['label', 'nama_penerima', 'telepon', 'alamat', 'utama'];
    protected $hidden = ['user_id', 'created_at', 'updated_at'];
    protected $casts = ['utama' => 'boolean'];
}
