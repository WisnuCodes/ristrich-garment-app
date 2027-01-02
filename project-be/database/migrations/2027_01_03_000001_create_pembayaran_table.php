<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pembayaran', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pemesanan_id')->constrained('pemesanan')->cascadeOnDelete();
            $table->string('order_id', 50)->unique();
            $table->string('jenis', 10);
            $table->unsignedBigInteger('nominal');
            $table->string('status', 15)->default('menunggu');
            $table->string('metode', 40)->nullable();
            $table->text('tautan')->nullable();
            $table->timestamp('kedaluwarsa_at')->nullable();
            $table->timestamp('dibayar_at')->nullable();
            // Diisi saat uangnya masuk tetapi tidak cocok dengan tagihan, supaya admin memeriksanya.
            $table->string('catatan', 200)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pembayaran');
    }
};
