<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('riwayat_stok', function (Blueprint $table) {
            $table->id();
            $table->foreignId('stok_bahan_id')->constrained('stok_bahan')->cascadeOnDelete();
            $table->string('jenis', 10);
            $table->integer('perubahan');
            $table->unsignedInteger('sisa');
            $table->json('ukuran')->nullable();
            // Kodenya disalin supaya catatan tetap terbaca setelah pesanannya dihapus.
            $table->string('kode_resi', 30)->nullable();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('catatan', 200)->nullable();
            $table->timestamp('created_at')->nullable();
            $table->index(['stok_bahan_id', 'id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('riwayat_stok');
    }
};
