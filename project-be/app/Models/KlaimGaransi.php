<?php

namespace App\Models;

use App\Notifications\Lonceng;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class KlaimGaransi extends Model
{
    public const DIPERIKSA = 'Menunggu diperiksa';

    public const DISETUJUI = 'Disetujui';

    public const DITOLAK = 'Ditolak';

    public const SELESAI = 'Selesai';

    /** Cakupannya mengikuti janji garansi di FAQ beranda. */
    public const MASALAH = ['Cacat jahitan', 'Jahitan lepas', 'Ukuran tidak sesuai', 'Masalah lain'];

    /** Status berikutnya yang boleh dipilih admin. */
    public const LANJUTAN = [
        self::DIPERIKSA => [self::DISETUJUI, self::DITOLAK],
        self::DISETUJUI => [self::SELESAI],
        self::DITOLAK   => [],
        self::SELESAI   => [],
    ];

    protected $table = 'klaim_garansi';

    protected $fillable = ['masalah', 'jumlah_pcs', 'keterangan', 'foto', 'status', 'tanggapan'];

    protected $casts = ['foto' => 'array', 'jumlah_pcs' => 'integer'];

    public function pemesanan(): BelongsTo
    {
        return $this->belongsTo(Pemesanan::class);
    }

    public function kabariPelanggan(): void
    {
        $resi = $this->pemesanan->kode_resi;
        [$judul, $isi] = match ($this->status) {
            self::DISETUJUI => ["Klaim garansi disetujui ({$resi})", $this->tanggapan],
            self::DITOLAK   => ["Klaim garansi ditolak ({$resi})", $this->tanggapan],
            self::SELESAI   => ["Klaim garansi selesai ({$resi})", $this->tanggapan ?: 'Perbaikan atau penggantian pakaian sudah selesai.'],
        };

        defer(fn () => $this->pemesanan->user?->notify(
            new Lonceng($judul, $isi, "/riwayat?buka={$this->pemesanan_id}", email: true)
        ));
    }
}
