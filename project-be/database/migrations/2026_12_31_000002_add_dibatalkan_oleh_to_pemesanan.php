<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Kosong pada pesanan lama yang batal: semuanya dibatalkan admin.
        Schema::table('pemesanan', fn (Blueprint $table) => $table->string('dibatalkan_oleh', 10)->nullable()->after('alasan_batal'));
    }

    public function down(): void
    {
        Schema::table('pemesanan', fn (Blueprint $table) => $table->dropColumn('dibatalkan_oleh'));
    }
};
