<?php

namespace Tests\Feature;

use App\Models\Pemesanan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LaporanTest extends TestCase
{
    use RefreshDatabase;

    private int $nomor = 1000;

    private function pesanan(string $masuk, array $data): void
    {
        $p = Pemesanan::create($data + [
            'kode_resi' => 'RG-2026-' . $this->nomor++, 'user_id' => User::factory()->create(['role' => 'pelanggan'])->id,
            'kategori_pakaian' => 'Polo', 'jenis_bahan' => 'Pique', 'warna_kain' => 'Navy', 'rincian_ukuran' => ['M' => 30],
            'total_pcs' => 30, 'status_pemesanan' => 'Selesai', 'file_desain' => 'desain.pdf',
        ]);
        $p->forceFill(['created_at' => $masuk])->save();
    }

    public function test_omzet_uang_masuk_dan_sisa_tagihan_dihitung_per_bulan(): void
    {
        $this->travelTo('2026-03-15 05:00:00');
        // 31 Januari 20.00 UTC sudah 1 Februari di Jakarta.
        $this->pesanan('2026-01-31 20:00:00', ['harga_final' => 1001, 'dp_nominal' => 501, 'dp_tanggal' => '2026-02-02', 'lunas_tanggal' => '2026-03-01']);
        $this->pesanan('2026-02-10 03:00:00', ['harga_final' => 2000, 'dp_nominal' => 1000, 'dp_tanggal' => '2026-02-11', 'kategori_pakaian' => 'Jaket']);
        $this->pesanan('2025-12-10 03:00:00', ['harga_final' => 500, 'lunas_tanggal' => '2026-01-05']);
        $this->pesanan('2026-02-12 03:00:00', ['harga_final' => 9000, 'status_pemesanan' => 'Dibatalkan']);
        $this->pesanan('2026-02-12 03:00:00', ['harga_final' => null]);

        $this->actingAs(User::factory()->create(['role' => 'pelanggan']), 'sanctum')->getJson('/api/admin/laporan')->assertForbidden();
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum');

        $this->getJson('/api/admin/laporan')->assertOk()
            ->assertJsonPath('data.pilihan_tahun', [2026, 2025])
            ->assertJsonPath('data.bulan', [
                ['bulan' => '2026-01', 'pesanan' => 0, 'pcs' => 0, 'omzet' => 0, 'uang_masuk' => 500],
                ['bulan' => '2026-02', 'pesanan' => 2, 'pcs' => 60, 'omzet' => 3001, 'uang_masuk' => 1501],
                ['bulan' => '2026-03', 'pesanan' => 0, 'pcs' => 0, 'omzet' => 0, 'uang_masuk' => 500],
            ])
            ->assertJsonPath('data.produk.0', ['nama' => 'Jaket', 'pcs' => 30, 'omzet' => 2000])
            ->assertJsonPath('data.sisa_tagihan', 1000);
        $this->getJson('/api/admin/laporan?tahun=2025')->assertJsonCount(12, 'data.bulan')->assertJsonPath('data.bulan.11.omzet', 500);
        $this->getJson('/api/admin/laporan?tahun=abc')->assertJsonValidationErrors('tahun');
    }
}
