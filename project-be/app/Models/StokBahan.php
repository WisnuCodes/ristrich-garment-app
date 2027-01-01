<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class StokBahan extends Model
{
    public const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '3XL'];

    protected $table = 'stok_bahan';
    public $timestamps = false;
    protected $casts = ['ukuran' => 'array', 'tersedia' => 'integer', 'versi' => 'integer', 'batas_menipis' => 'integer'];
    protected $appends = ['menipis', 'ukuran_kurang'];

    public function getMenipisAttribute(): bool
    {
        return $this->tersedia !== null && ($this->tersedia <= $this->batas_menipis || $this->ukuran_kurang);
    }

    /**
     * Ukuran yang habis atau sisanya di bawah jatahnya dari batas peringatan (batas dibagi rata ke semua ukuran).
     *
     * @return list<string>
     */
    public function getUkuranKurangAttribute(): array
    {
        $jatah = intdiv($this->batas_menipis ?? 0, count(self::SIZES));

        return array_values(array_filter(self::SIZES, fn ($size) => $this->ukuran !== null && $this->ukuran[$size] <= $jatah));
    }

    /**
     * Ukuran yang sama sekali kosong.
     *
     * @return list<string>
     */
    private function ukuranHabis(): array
    {
        return array_values(array_filter($this->ukuran_kurang, fn ($size) => $this->ukuran[$size] <= 0));
    }

    public static function check(string $name, array $sizes, bool $lock = false): ?self
    {
        $query = self::where('nama', trim($name));
        $stock = ($lock ? $query->lockForUpdate() : $query)->first();
        if ($stock?->tersedia === null) {
            return null;
        }

        if ($stock->ukuran !== null) {
            foreach (self::SIZES as $size) {
                $available = $stock->ukuran[$size];
                if (($sizes[$size] ?? 0) > $available) {
                    throw ValidationException::withMessages([
                        'jenis_bahan' => ["{$stock->nama} ukuran {$size} tersedia {$available} pcs. Sesuaikan jumlah atau pilih bahan lain."],
                    ]);
                }
            }
        } elseif (array_sum($sizes) > $stock->tersedia) {
            throw ValidationException::withMessages([
                'jenis_bahan' => ["Stok {$stock->nama} tersisa {$stock->tersedia} pcs. Pilih bahan lain atau kurangi jumlah pesanan."],
            ]);
        }

        return $stock;
    }

    public function riwayat(): HasMany
    {
        return $this->hasMany(RiwayatStok::class)->latest('id');
    }

    /**
     * Catat selisih dari jumlah sebelumnya. Tidak ada catatan bila jumlahnya tetap.
     */
    public function catat(string $jenis, ?int $totalLama, ?array $ukuranLama, array $data = []): void
    {
        $selisih = null;
        // Stok awal tanpa rincian ukuran tidak bisa dibandingkan per ukuran.
        if ($this->ukuran !== null && ($ukuranLama !== null || $totalLama === null)) {
            $selisih = array_filter(array_map(
                fn ($size) => $this->ukuran[$size] - ($ukuranLama[$size] ?? 0),
                array_combine(self::SIZES, self::SIZES)
            ));
        }
        $perubahan = $this->tersedia - ($totalLama ?? 0);
        if ($perubahan || $selisih || isset($data['catatan'])) {
            $this->riwayat()->create([
                'jenis' => $jenis, 'perubahan' => $perubahan, 'sisa' => $this->tersedia,
                'ukuran' => $selisih, 'user_id' => auth()->id(), ...$data,
            ]);
        }
    }

    private function adjust(Pemesanan $order, int $direction): void
    {
        $totalLama = $this->tersedia;
        $ukuranLama = $this->ukuran;
        $menipisSebelumnya = $this->menipis;
        $kurangSebelumnya = $this->ukuran_kurang;
        $habisSebelumnya = $this->ukuranHabis();
        $sizes = $this->ukuran;
        if ($sizes !== null) {
            foreach (self::SIZES as $size) {
                $sizes[$size] += $direction * ($order->rincian_ukuran[$size] ?? 0);
            }
            $this->ukuran = $sizes;
        }
        $this->tersedia += $direction * $order->total_pcs;
        $this->versi++;
        $this->saveOrFail();
        $this->catat($direction < 0 ? 'terima' : 'batal', $totalLama, $ukuranLama, ['kode_resi' => $order->kode_resi]);

        // Hanya saat baru melewati batas, supaya admin tidak menerima kabar yang sama di setiap pesanan.
        $habisBaru = array_diff($this->ukuranHabis(), $habisSebelumnya);
        $kurangBaru = array_diff($this->ukuran_kurang, $kurangSebelumnya);
        if (($this->menipis && !$menipisSebelumnya) || $habisBaru || $kurangBaru) {
            $judul = match (true) {
                !$this->tersedia  => "Stok {$this->nama} habis",
                (bool) $habisBaru => "Stok {$this->nama} ukuran " . implode(', ', $habisBaru) . ' habis',
                (bool) $kurangBaru => "Stok {$this->nama} ukuran " . implode(', ', $kurangBaru) . ' menipis',
                default           => "Stok {$this->nama} menipis",
            };
            DB::afterCommit(fn () => User::kabariAdmin(
                $judul,
                "Tersisa {$this->tersedia} pcs setelah pesanan {$order->kode_resi} diterima. Batas peringatannya {$this->batas_menipis} pcs.",
                '/admin/stok?menipis=1'
            ));
        }
    }

    public static function applyStatus(Pemesanan $order, string $next): void
    {
        if ($next === 'Dibatalkan' && $order->stok_bahan_id) {
            self::lockForUpdate()->findOrFail($order->stok_bahan_id)->adjust($order, 1);
            $order->stok_bahan_id = null;
        }

        if ($next === 'Pesanan Diterima' && !$order->stok_bahan_id
            && in_array($order->status_pemesanan, [Pemesanan::PENDING, 'Dibatalkan'], true)) {
            $stock = self::check($order->jenis_bahan, $order->rincian_ukuran, true);
            if ($stock) {
                $stock->adjust($order, -1);
                $order->stok_bahan_id = $stock->id;
            }
        }
    }
}
