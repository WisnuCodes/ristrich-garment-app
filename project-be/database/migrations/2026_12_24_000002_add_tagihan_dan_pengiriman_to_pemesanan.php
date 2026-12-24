<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('pemesanan', function (Blueprint $table) {
            $table->unsignedBigInteger('harga_final')->nullable()->after('estimasi_total');
            $table->unsignedBigInteger('dp_nominal')->nullable()->after('harga_final');
            $table->date('dp_tanggal')->nullable()->after('dp_nominal');
            $table->date('lunas_tanggal')->nullable()->after('dp_tanggal');
            $table->string('metode_pengiriman', 10)->nullable()->after('lunas_tanggal');
            $table->string('nama_penerima', 100)->nullable()->after('metode_pengiriman');
            $table->string('telepon_penerima', 20)->nullable()->after('nama_penerima');
            $table->text('alamat_pengiriman')->nullable()->after('telepon_penerima');
            $table->string('ekspedisi', 50)->nullable()->after('alamat_pengiriman');
            $table->string('nomor_resi_ekspedisi', 60)->nullable()->after('ekspedisi');
            $table->date('dikirim_tanggal')->nullable()->after('nomor_resi_ekspedisi');
        });
    }

    public function down(): void
    {
        Schema::table('pemesanan', function (Blueprint $table) {
            $table->dropColumn([
                'harga_final', 'dp_nominal', 'dp_tanggal', 'lunas_tanggal',
                'metode_pengiriman', 'nama_penerima', 'telepon_penerima', 'alamat_pengiriman',
                'ekspedisi', 'nomor_resi_ekspedisi', 'dikirim_tanggal',
            ]);
        });
    }
};
