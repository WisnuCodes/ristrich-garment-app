<?php

namespace App\Models;

use App\Notifications\KabarPesanan;
use App\Services\Midtrans;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class Pemesanan extends Model
{
    public const PENDING = 'Menunggu Konfirmasi Admin';

    use HasFactory;

    protected $table = 'pemesanan';

    /**
     * Perkiraan bagian waktu kerja yang tersisa saat tahap ini dimulai.
     */
    private const SISA_KERJA = [
        'Sedang Dipotong & Dijahit' => 0.7,
        'QC & Finishing'            => 0.2,
    ];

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
        'harga_final',
        'dp_nominal',
        'dp_tanggal',
        'lunas_tanggal',
        'metode_pengiriman',
        'nama_penerima',
        'telepon_penerima',
        'alamat_pengiriman',
        'ekspedisi',
        'nomor_resi_ekspedisi',
        'dikirim_tanggal',
        'diterima_tanggal',
        'target_selesai',
        'alasan_target',
        'tanggal_tahap',
        'alasan_batal',
        'dibatalkan_oleh',
    ];

    protected $casts = [
        'rincian_ukuran' => 'array',
        'detail_produksi' => 'array',
        'total_pcs' => 'integer',
        'harga_final' => 'integer',
        'dp_nominal' => 'integer',
        'dp_tanggal' => 'date',
        'lunas_tanggal' => 'date',
        'dikirim_tanggal' => 'date',
        'diterima_tanggal' => 'date',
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

    public function klaimGaransi(): HasMany
    {
        return $this->hasMany(KlaimGaransi::class)->latest('id');
    }

    public function pembayaran(): HasMany
    {
        return $this->hasMany(Pembayaran::class)->latest('id');
    }

    public function ulasan(): HasOne
    {
        return $this->hasOne(Ulasan::class);
    }

    /**
     * Data singkat untuk kalender dan papan dashboard. Hari ini memakai tanggal di workshop.
     */
    public function ringkas(): array
    {
        $target = $this->target_selesai?->toDateString();

        return [
            ...$this->only(['id', 'kode_resi', 'kategori_pakaian', 'warna_kain', 'total_pcs', 'status_pemesanan', 'metode_pengiriman']),
            'pelanggan'      => $this->user?->name,
            'target_selesai' => $target,
            'terlambat'      => $target && $this->status_pemesanan !== 'Selesai' && $target < now('Asia/Jakarta')->toDateString(),
            'created_at'     => $this->created_at?->toIso8601String(),
        ];
    }

    /**
     * Produksi selesai dan, untuk pesanan kirim, paketnya sudah berangkat.
     */
    public function sudahDiTangan(): bool
    {
        return $this->status_pemesanan === 'Selesai'
            && ($this->metode_pengiriman !== 'kirim' || $this->dikirim_tanggal || $this->diterima_tanggal);
    }

    /**
     * Satu klaim berjalan per pesanan. Klaim baru boleh setelah yang lama selesai atau ditolak.
     */
    public function bisaKlaim(): bool
    {
        return $this->sudahDiTangan()
            && !$this->klaimGaransi->contains(fn ($k) => in_array($k->status, [KlaimGaransi::DIPERIKSA, KlaimGaransi::DISETUJUI], true));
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
     * Nominal DP dibekukan saat DP dicatat, jadi sisa tagihan tetap benar
     * walaupun harga final berubah setelahnya.
     */
    public function tagihan(): ?array
    {
        if (!$this->harga_final) {
            return null;
        }

        $terbayar = $this->lunas_tanggal ? $this->harga_final : ($this->dp_nominal ?? 0);

        return [
            'harga_final'   => $this->harga_final,
            'dp_nominal'    => $this->dp_nominal ?? self::dp($this->harga_final),
            'dp_tanggal'    => $this->dp_tanggal?->toDateString(),
            'lunas_tanggal' => $this->lunas_tanggal?->toDateString(),
            'sisa'          => $this->harga_final - $terbayar,
            'status'        => $this->lunas_tanggal ? 'Lunas' : ($this->dp_tanggal ? 'DP diterima' : 'Menunggu DP'),
        ];
    }

    /**
     * Yang boleh dibayar online sekarang, jenis ke nominalnya. Pelanggan memilih DP atau langsung
     * lunas begitu pesanan punya harga, tanpa menunggu admin. Kosong kalau tidak ada yang perlu dibayar.
     *
     * @return array<string, int>
     */
    public function tagihanOnline(): array
    {
        $tagihan = $this->tagihan();
        if (!Midtrans::aktif() || !$tagihan || $tagihan['sisa'] < 1 || $this->status_pemesanan === 'Dibatalkan') {
            return [];
        }
        $dp = $this->dp_tanggal || $this->status_pemesanan === 'Selesai' ? [] : ['dp' => $tagihan['dp_nominal']];

        return $dp + ['lunas' => $tagihan['sisa']];
    }

    /**
     * @return Collection<int, Pembayaran>
     */
    public function pembayaranMenunggu(): Collection
    {
        return $this->pembayaran()->where('status', Pembayaran::MENUNGGU)->get();
    }

    /**
     * Tutup halaman bayar yang hampir habis waktunya atau tidak cocok lagi dengan tagihan,
     * misalnya setelah admin mengubah harga, mencatat uang tunai, atau membatalkan pesanan.
     * Dengan `$jenis`, halaman bayar untuk pilihan lain ikut ditutup.
     */
    public function tutupPembayaranLama(?string $jenis = null): void
    {
        $tagihan = $this->tagihanOnline();
        $this->pembayaranMenunggu()
            ->reject(fn (Pembayaran $b) => ($tagihan[$b->jenis] ?? null) === $b->nominal && in_array($jenis, [null, $b->jenis], true) && $b->kedaluwarsa_at > now()->addMinutes(10))
            ->each->tutup();
    }

    /**
     * Dokumen yang sudah bisa diunduh beserta nomornya. Nomornya mengikuti
     * kode pesanan, jadi tetap sama setiap kali diunduh.
     *
     * @return array<string, string>
     */
    public function dokumen(): array
    {
        $kode = Str::after($this->kode_resi, 'RG-');

        return array_filter([
            'invoice'        => $this->harga_final && $this->status_pemesanan !== 'Dibatalkan' ? "INV-{$kode}" : null,
            'kuitansi-dp'    => $this->harga_final && $this->dp_tanggal ? "KW-{$kode}-DP" : null,
            'kuitansi-lunas' => $this->harga_final && $this->lunas_tanggal ? "KW-{$kode}-LUNAS" : null,
        ]);
    }

    /**
     * Pesanan yang berjalan, selesai, atau sudah menerima uang adalah catatan usaha.
     */
    public function alasanTidakBisaDihapus(): ?string
    {
        return match (true) {
            $this->dp_tanggal || $this->lunas_tanggal
                || $this->pembayaran->whereIn('status', [Pembayaran::BERHASIL, Pembayaran::DIKEMBALIKAN])->isNotEmpty() => 'Sudah ada pembayaran yang tercatat.',
            $this->pembayaran->contains(fn ($b) => $b->status === Pembayaran::MENUNGGU && $b->kedaluwarsa_at?->isFuture()) => 'Halaman bayar onlinenya masih aktif. Tunggu sampai kedaluwarsa, paling lama 24 jam.',
            $this->status_pemesanan === 'Selesai' => 'Pesanan selesai disimpan sebagai catatan usaha.',
            !in_array($this->status_pemesanan, [self::PENDING, 'Dibatalkan'], true) => 'Batalkan pesanan ini dulu.',
            default => null,
        };
    }

    /**
     * Pelanggan boleh membatalkan sendiri sebelum admin menerima pesanan dan sebelum ada uang masuk.
     */
    public function bisaDibatalkanPelanggan(): bool
    {
        return $this->status_pemesanan === self::PENDING && !$this->dp_tanggal && !$this->lunas_tanggal;
    }

    /**
     * Setelah admin mengganti harga hitungan otomatis, perubahan rincian harus lewat admin.
     */
    public function bisaDiubahPelanggan(): bool
    {
        return $this->bisaDibatalkanPelanggan()
            && (!$this->harga_final || $this->harga_final === (int) $this->estimasi_total);
    }

    /**
     * Email dikirim setelah respons, jadi admin tidak menunggu dan gangguan
     * server email tidak menggagalkan perubahan status.
     */
    public function kabari(string $kabar): void
    {
        defer(fn () => $this->user?->notify(new KabarPesanan($this, $kabar)));
    }

    public static function rupiah(int $nilai): string
    {
        return 'Rp ' . number_format($nilai, 0, ',', '.');
    }

    public static function dp(int $harga): int
    {
        return intdiv($harga + 1, 2);
    }

    /**
     * Hari kerja workshop Senin sampai Sabtu, dihitung mulai besok. Libur
     * nasional tidak dihitung; admin menyesuaikan tanggalnya saat menyetujui.
     */
    public function usulanTarget(): ?string
    {
        $hari = $this->layanan?->estimasi_hari;

        return $hari ? self::tambahHariKerja($hari) : null;
    }

    /**
     * Target yang lebih cepat per tahap berikutnya, hanya jika produksi
     * mendahului jadwal. Target tidak pernah dimundurkan otomatis.
     */
    public function targetMaju(): array
    {
        $hari = $this->layanan?->estimasi_hari;
        $target = $this->target_selesai?->toDateString();
        if (!$hari || !$target || $this->status_step < 1) {
            return [];
        }

        $maju = [];
        foreach (self::SISA_KERJA as $tahap => $sisa) {
            $tanggal = self::tambahHariKerja((int) ceil($hari * $sisa));
            if (self::step($tahap) > $this->status_step && $tanggal < $target) {
                $maju[$tahap] = $tanggal;
            }
        }

        return $maju;
    }

    private static function tambahHariKerja(int $hari): string
    {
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
            // Pesanan yang disetujui ulang diproduksi lagi, jadi catatan kirim lama tidak berlaku.
            $this->fill(array_fill_keys(['ekspedisi', 'nomor_resi_ekspedisi', 'dikirim_tanggal', 'diterima_tanggal'], null));
        } elseif (($target ??= $this->targetMaju()[$next] ?? null) && $next !== 'Dibatalkan' && $target !== $this->target_selesai?->toDateString()) {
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
        return self::step($this->status_pemesanan);
    }

    private static function step(?string $status): int
    {
        return match ($status) {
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
