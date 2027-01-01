<?php

namespace App\Models;

use App\Events\KabarPribadi;
use App\Notifications\AturUlangSandi;
use App\Notifications\Lonceng;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\Notification;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Database\Eloquent\Relations\HasMany;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'phone_number',
        'password',
        'role',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function sendPasswordResetNotification($token): void
    {
        $this->notify(new AturUlangSandi($token));
    }

    /**
     * Isi lonceng semua admin, dikirim setelah respons supaya pelanggan tidak menunggu.
     */
    public static function kabariAdmin(string $judul, string $isi, string $tautan): void
    {
        defer(fn () => Notification::send(
            self::where('role', 'admin')->get(),
            new Lonceng($judul, $isi, $tautan)
        ));
    }

    /**
     * Minta halaman admin yang sedang terbuka mengambil data terbaru. Dinamai supaya
     * beberapa perubahan dalam satu permintaan hanya disiarkan sekali.
     */
    public static function segarkanAdmin(): void
    {
        defer(function () {
            if ($admin = self::where('role', 'admin')->pluck('id')->all()) {
                broadcast(new KabarPribadi($admin, 'data'));
            }
        }, 'segarkan-admin');
    }

    /**
     * Relasi ke pesanan yang dibuat oleh user ini.
     */
    public function pemesanan(): HasMany
    {
        return $this->hasMany(Pemesanan::class, 'user_id');
    }

    public function alamat(): HasMany
    {
        return $this->hasMany(Alamat::class);
    }

    /**
     * Percakapan milik pelanggan ini, termasuk balasan admin.
     */
    public function chat(): HasMany
    {
        return $this->hasMany(PesanChat::class, 'pelanggan_id');
    }

    /**
     * Cek apakah user adalah administrator.
     */
    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    /**
     * Cek apakah user adalah pelanggan biasa.
     */
    public function isPelanggan(): bool
    {
        return $this->role === 'pelanggan';
    }
}
