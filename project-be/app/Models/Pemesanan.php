<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class Pemesanan extends Model
{
    public const PENDING = 'Menunggu Konfirmasi Admin';

    use HasFactory;

    protected $table = 'pemesanan';

    protected $fillable = [
        'kode_resi',
        'user_id',
        'kategori_pakaian',
        'jenis_bahan',
        'warna_kain',
        'rincian_ukuran',
        'detail_produksi',
        'total_pcs',
        'estimasi_harga_satuan',
        'estimasi_total',
        'file_desain',
        'catatan_pesanan',
        'status_pemesanan',
        'alasan_batal',
    ];

    protected $casts = [
        'rincian_ukuran' => 'array',
        'detail_produksi' => 'array',
        'total_pcs' => 'integer',
    ];

    protected $appends = [
        'status_step',
        'timeline',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    /**
     * Desain disimpan di disk privat. Berkas lama masih ada di disk publik.
     */
    public function diskDesain(): ?string
    {
        foreach (['local', 'public'] as $disk) {
            if ($this->file_desain && Storage::disk($disk)->exists($this->file_desain)) {
                return $disk;
            }
        }

        return null;
    }

    /**
     * Mengembalikan step numerik (0 menunggu konfirmasi, 1 - 5 produksi) untuk progress bar.
     * Jika status 'Dibatalkan', return -1.
     */
    public function getStatusStepAttribute(): int
    {
        return match ($this->status_pemesanan) {
            self::PENDING                => 0,
            'Pesanan Diterima'           => 1,
            'Antrean Produksi'           => 2,
            'Sedang Dipotong & Dijahit'  => 3,
            'QC & Finishing'             => 4,
            'Selesai'                    => 5,
            'Dibatalkan'                 => -1,
            default                      => 1,
        };
    }

    /**
     * Timeline visual alur konveksi busana.
     */
    public function getTimelineAttribute(): array
    {
        $currentStep = $this->status_step;
        $isCancelled = $this->status_pemesanan === 'Dibatalkan';

        $steps = [
            [
                'step' => 1,
                'label' => 'Pesanan Diterima',
                'description' => 'Admin menyetujui desain dan rincian pesanan.',
                'completed' => !$isCancelled && $currentStep >= 1,
                'active' => !$isCancelled && $currentStep === 1,
            ],
            [
                'step' => 2,
                'label' => 'Antrean Produksi',
                'description' => 'Desain siap cetak, bahan baku dialokasikan dari gudang',
                'completed' => !$isCancelled && $currentStep >= 2,
                'active' => !$isCancelled && $currentStep === 2,
            ],
            [
                'step' => 3,
                'label' => 'Sedang Dipotong & Dijahit',
                'description' => 'Proses pemotongan pola kain, sablon/bordir, & perakitan jahit',
                'completed' => !$isCancelled && $currentStep >= 3,
                'active' => !$isCancelled && $currentStep === 3,
            ],
            [
                'step' => 4,
                'label' => 'QC & Finishing',
                'description' => 'Pembersihan sisa benang, steam uap, & quality control',
                'completed' => !$isCancelled && $currentStep >= 4,
                'active' => !$isCancelled && $currentStep === 4,
            ],
            [
                'step' => 5,
                'label' => 'Selesai',
                'description' => 'Pesanan selesai 100%, siap diambil atau dikirim ekspedisi',
                'completed' => !$isCancelled && $currentStep >= 5,
                'active' => !$isCancelled && $currentStep === 5,
            ],
        ];

        return $steps;
    }
}
