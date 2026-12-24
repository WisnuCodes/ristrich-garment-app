<?php

namespace Database\Seeders;

use App\Models\StokBahan;
use Illuminate\Database\Seeder;

class StokBahanSeeder extends Seeder
{
    private const TOTAL_AWAL = 500;

    private const PERSEN = ['S' => 12, 'M' => 25, 'L' => 30, 'XL' => 18, 'XXL' => 10, '3XL' => 5];

    /**
     * Hanya mengisi bahan yang belum dirinci per ukuran, supaya aman dijalankan
     * ulang tanpa menimpa stok yang sudah diatur admin.
     */
    public function run(): void
    {
        foreach (StokBahan::whereNull('ukuran')->get() as $stok) {
            $total = $stok->tersedia ?? self::TOTAL_AWAL;
            $ukuran = array_map(fn (int $persen) => intdiv($total * $persen, 100), self::PERSEN);
            $ukuran['L'] += $total - array_sum($ukuran);

            $stok->ukuran = $ukuran;
            $stok->tersedia = $total;
            $stok->versi++;
            $stok->saveOrFail();
        }
    }
}
