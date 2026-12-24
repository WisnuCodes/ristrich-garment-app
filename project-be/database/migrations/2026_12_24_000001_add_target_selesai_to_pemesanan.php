<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pemesanan', function (Blueprint $table) {
            $table->date('target_selesai')->nullable()->after('status_pemesanan');
            $table->text('alasan_target')->nullable()->after('target_selesai');
            $table->json('tanggal_tahap')->nullable()->after('alasan_target');
        });
    }

    public function down(): void
    {
        Schema::table('pemesanan', function (Blueprint $table) {
            $table->dropColumn(['target_selesai', 'alasan_target', 'tanggal_tahap']);
        });
    }
};
