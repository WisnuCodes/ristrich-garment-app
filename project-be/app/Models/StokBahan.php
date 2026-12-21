<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Validation\ValidationException;

class StokBahan extends Model
{
    public const SIZES = ['S', 'M', 'L', 'XL', 'XXL', '3XL'];

    protected $table = 'stok_bahan';
    public $timestamps = false;
    protected $casts = ['ukuran' => 'array', 'tersedia' => 'integer', 'versi' => 'integer'];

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

    private function adjust(Pemesanan $order, int $direction): void
    {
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
