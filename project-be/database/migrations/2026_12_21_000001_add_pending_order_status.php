<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    private const PENDING = 'Menunggu Konfirmasi Admin';

    public function up(): void
    {
        $this->changeStatus(true);
    }

    public function down(): void
    {
        if (DB::table('pemesanan')->where('status_pemesanan', self::PENDING)->exists()) {
            throw new RuntimeException('Selesaikan konfirmasi pesanan sebelum rollback.');
        }
        $this->changeStatus(false);
    }

    private function changeStatus(bool $pending): void
    {
        $statuses = [
            'Pesanan Diterima', 'Antrean Produksi', 'Sedang Dipotong & Dijahit',
            'QC & Finishing', 'Selesai', 'Dibatalkan',
        ];
        if ($pending) {
            $statuses[] = self::PENDING;
        }

        Schema::table('pemesanan', function (Blueprint $table) use ($statuses, $pending) {
            $table->enum('status_pemesanan', $statuses)
                ->default($pending ? self::PENDING : 'Pesanan Diterima')->change();
        });
    }
};
