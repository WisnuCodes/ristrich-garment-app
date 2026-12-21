<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pemesanan', function (Blueprint $table) {
            $table->json('detail_produksi')->nullable()->after('rincian_ukuran');
            $table->unsignedInteger('estimasi_harga_satuan')->nullable()->after('total_pcs');
            $table->unsignedBigInteger('estimasi_total')->nullable()->after('estimasi_harga_satuan');
        });
    }

    public function down(): void
    {
        Schema::table('pemesanan', function (Blueprint $table) {
            $table->dropColumn(['detail_produksi', 'estimasi_harga_satuan', 'estimasi_total']);
        });
    }
};
