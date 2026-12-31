<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ulasan', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pemesanan_id')->unique()->constrained('pemesanan')->cascadeOnDelete();
            $table->unsignedTinyInteger('nilai');
            $table->text('isi');
            // Nama pilihan pelanggan, jadi nama akun tidak tampil di situs tanpa persetujuan.
            $table->string('nama_tampil', 60);
            $table->text('balasan')->nullable();
            $table->boolean('tampil')->default(true)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ulasan');
    }
};
