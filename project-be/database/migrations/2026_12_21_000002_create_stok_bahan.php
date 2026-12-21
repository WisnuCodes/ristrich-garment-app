<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stok_bahan', function (Blueprint $table) {
            $table->id();
            $table->string('nama', 100)->unique();
            $table->unsignedInteger('tersedia')->nullable();
            $table->unsignedInteger('versi')->default(0);
        });

        $names = [
            'American Drill 1919', 'Nagata Drill Japan', 'Taipan Tropical', 'Castillo Drill',
            'Cotton Combed 30s Reaktif', 'Cotton Combed 24s', 'Cotton Bamboo 30s', 'Supima Cotton',
            'Lacoste Pique CVC 24s', 'Lacoste Katun 100%', 'Katun Honeycomb Pique',
            'Cotton Fleece Tebal 300gsm', 'Taslan Waterproof Balon', 'Baby Terry Premium',
            'Ribstop Tornado', 'Drill Heavy Weight', 'Parasut Ripstop Furing Mesh',
            'Dryfit Milano', 'Dryfit Brazil', 'Serena Premium', 'Waffle Hexagon',
        ];
        DB::table('stok_bahan')->insert(array_map(fn ($name) => ['nama' => $name], $names));

        Schema::table('pemesanan', function (Blueprint $table) {
            $table->unsignedBigInteger('stok_bahan_id')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('pemesanan', fn (Blueprint $table) => $table->dropColumn('stok_bahan_id'));
        Schema::dropIfExists('stok_bahan');
    }
};
