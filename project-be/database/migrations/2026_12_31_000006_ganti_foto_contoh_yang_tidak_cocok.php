<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    // Hanya baris yang masih memakai foto contoh lama yang diubah; foto unggahan admin tidak tersentuh.
    private const FOTO = [
        ['layanan', '1617137984095-74e4e5e3613f', '1504307651254-35680f356dfd'],
        ['portofolio', '1509967419530-da38b4704bc6', '1556821840-3a63f95609a7'],
        ['portofolio', '1578575437130-527eed3abbec', '1541888946425-d81bb19240f5'],
        ['portofolio', '1543351611-58f69d7c1781', '1517466787929-bc90951d0974'],
    ];

    public function up(): void
    {
        foreach (self::FOTO as [$tabel, $lama, $baru]) {
            DB::table($tabel)->where('gambar', $this->url($lama))->update(['gambar' => $this->url($baru)]);
        }
    }

    public function down(): void
    {
        foreach (self::FOTO as [$tabel, $lama, $baru]) {
            DB::table($tabel)->where('gambar', $this->url($baru))->update(['gambar' => $this->url($lama)]);
        }
    }

    private function url(string $id): string
    {
        return "https://images.unsplash.com/photo-{$id}?w=800&auto=format&fit=crop&q=80";
    }
};
