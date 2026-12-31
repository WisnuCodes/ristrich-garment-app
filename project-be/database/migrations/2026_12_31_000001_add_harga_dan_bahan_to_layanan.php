<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('layanan', function (Blueprint $table) {
            $table->unsignedInteger('harga_dasar')->nullable()->after('deskripsi');
            $table->json('bahan')->nullable()->after('harga_dasar');
            $table->json('tambahan')->nullable()->after('bahan');
        });

        foreach (require database_path('data/harga-awal.php') as $nama => [$harga, $bahan, $tambahan]) {
            DB::table('layanan')->where('nama_layanan', $nama)->update([
                'harga_dasar' => $harga,
                'bahan'       => json_encode(array_map(
                    fn ($nama, $selisih) => compact('nama', 'selisih'), array_keys($bahan), $bahan
                )),
                'tambahan'    => json_encode($tambahan),
            ]);
        }
    }

    public function down(): void
    {
        Schema::table('layanan', fn (Blueprint $table) => $table->dropColumn(['harga_dasar', 'bahan', 'tambahan']));
    }
};
