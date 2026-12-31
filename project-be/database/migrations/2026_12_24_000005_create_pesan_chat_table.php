<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Satu pelanggan punya satu percakapan yang dibaca bersama oleh semua admin.
        Schema::create('pesan_chat', function (Blueprint $table) {
            $table->id();
            $table->foreignId('pelanggan_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('pengirim_id')->nullable()->constrained('users')->nullOnDelete();
            $table->boolean('dari_admin');
            $table->text('isi')->nullable();
            $table->string('foto')->nullable();
            $table->timestamp('dibaca_pada')->nullable();
            $table->timestamps();
            $table->index(['pelanggan_id', 'id']);
            $table->index(['dari_admin', 'dibaca_pada']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pesan_chat');
    }
};
