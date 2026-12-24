<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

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
        'target_selesai',
        'alasan_target',
        'tanggal_tahap',
        'alasan_batal',
    ];

    protected $casts = [
        'rincian_ukuran' => 'array',
        'detail_produksi' => 'array',
        'total_pcs' => 'integer',
        'target_selesai' => 'date',
        'tanggal_tahap' => 'array',
    ];

    protected $appends = [
        'status_step',
        'timeline',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function layanan(): BelongsTo
    {
        return $this->belongsTo(Layanan::class, 'kategori_pakaian', 'nama_layanan');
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
     * Hari kerja workshop Senin sampai Sabtu, dihitung mulai besok. Libur
     * nasional tidak dihitung; admin menyesuaikan tanggalnya saat menyetujui.
     */
    public function usulanTarget(): ?string
    {
        $hari = $this->layanan?->estimasi_hari;
        if (!$hari) {
            return null;
        }

        $mulai = now('Asia/Jakarta');
        $jumlahMinggu = intdiv($mulai->dayOfWeek + $hari - 1, 6);

        return $mulai->addDays($hari + $jumlahMinggu)->toDateString();
    }

    /**
     * Mencatat tanggal tahap dan target selesai. Dipanggil sebelum status diganti.
     */
    public function aturJadwal(string $next, ?string $target, ?string $alasan): void
    {
        $disetujui = $next === 'Pesanan Diterima'
            && in_array($this->status_pemesanan, [self::PENDING, 'Dibatalkan'], true);

        if ($disetujui) {
            $this->tanggal_tahap = null;
            $this->target_selesai = $target ?? $this->usulanTarget();
            $this->alasan_target = null;
        } elseif ($target && $next !== 'Dibatalkan' && $target !== $this->target_selesai?->toDateString()) {
            $mundur = $this->target_selesai && $target > $this->target_selesai->toDateString();
            if ($mundur && !$alasan) {
                throw ValidationException::withMessages([
                    'alasan_target' => ['Tulis alasan target mundur supaya pelanggan tahu penyebabnya.'],
                ]);
            }
            $this->target_selesai = $target;
            $this->alasan_target = $mundur ? $alasan : null;
        }

        if ($next !== $this->status_pemesanan) {
            $this->tanggal_tahap = [...($this->tanggal_tahap ?? []), $next => now()->toIso8601String()];
        }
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

        return array_map(fn (array $step) => $step + [
            'tanggal' => $step['completed'] ? ($this->tanggal_tahap[$step['label']] ?? null) : null,
        ], $steps);
    }
}
