<?php

namespace Tests\Feature;

use App\Models\Layanan;
use App\Models\Pemesanan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class JadwalPesananTest extends TestCase
{
    use RefreshDatabase;

    private function pesanan(array $data = []): Pemesanan
    {
        Layanan::firstOrCreate(['nama_layanan' => 'Kemeja PDH'], [
            'deskripsi' => 'Kemeja dinas', 'bahan_rekomendasi' => 'Drill', 'gambar' => 'layanan/uji.jpg', 'minimal_order' => 24, 'estimasi_hari' => 14,
        ]);

        return Pemesanan::create($data + [
            'kode_resi' => 'RG-2026-7001',
            'user_id' => User::factory()->create(['role' => 'pelanggan'])->id,
            'kategori_pakaian' => 'Kemeja PDH',
            'jenis_bahan' => 'Kain uji',
            'warna_kain' => 'Navy',
            'rincian_ukuran' => ['S' => 24],
            'total_pcs' => 24,
            'file_desain' => 'mockups/rahasia.png',
            'status_pemesanan' => Pemesanan::PENDING,
        ]);
    }

    public function test_order_below_service_minimum_is_rejected(): void
    {
        Storage::fake('local');
        $pesanan = $this->pesanan();
        $data = [
            'kategori_pakaian' => 'Kemeja PDH',
            'jenis_bahan' => 'Kain uji',
            'warna_kain' => 'Navy',
            'rincian_ukuran' => ['S' => 23],
            'file_desain' => UploadedFile::fake()->create('desain.pdf', 100, 'application/pdf'),
        ];
        $this->actingAs($pesanan->user, 'sanctum');

        $this->postJson('/api/pemesanan', $data)->assertJsonValidationErrors('rincian_ukuran');
        $data['rincian_ukuran'] = ['S' => 20, 'M' => 4];
        $this->postJson('/api/pemesanan', $data)->assertCreated();
    }
}
