<?php

namespace Tests\Feature;

use App\Models\Layanan;
use App\Models\StokBahan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ProdukTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('public');
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum');
    }

    private function isian(array $ganti = []): array
    {
        return [
            'nama_layanan' => 'Celemek Kafe',
            'deskripsi'    => 'Celemek bahan kanvas.',
            'harga_dasar'  => 40000,
            'bahan'        => json_encode([['nama' => 'Kanvas Marsoto', 'selisih' => '0'], ['nama' => 'Nagata Drill Japan', 'selisih' => '7000']]),
            'tambahan'     => json_encode(['saku_tambahan']),
            'gambar'       => UploadedFile::fake()->image('celemek.jpg'),
            ...$ganti,
        ];
    }

    public function test_produk_baru_punya_harga_dan_bahannya_masuk_daftar_stok(): void
    {
        $this->post('/api/admin/layanan', $this->isian())->assertCreated()
            ->assertJsonPath('data.harga_dasar', 40000)
            ->assertJsonPath('data.bahan.1', ['nama' => 'Nagata Drill Japan', 'selisih' => 7000])
            ->assertJsonPath('data.bahan_rekomendasi', 'Kanvas Marsoto, Nagata Drill Japan')
            ->assertJsonPath('data.tambahan', ['saku_tambahan']);

        $this->assertSame(1, StokBahan::where('nama', 'Kanvas Marsoto')->whereNull('tersedia')->count());
        $this->assertSame(1, StokBahan::where('nama', 'Nagata Drill Japan')->count());
        $this->getJson('/api/layanan')->assertJsonFragment(['harga_dasar' => 40000]);
    }

    public function test_mengubah_harga_tidak_menghapus_foto_dan_data_lain(): void
    {
        $id = $this->post('/api/admin/layanan', $this->isian())->json('data.id');
        $foto = Layanan::find($id)->gambar;

        $this->putJson("/api/admin/layanan/{$id}", ['harga_dasar' => 45000, 'gambar' => null])->assertOk()
            ->assertJsonPath('data.harga_dasar', 45000)
            ->assertJsonCount(2, 'data.bahan')
            ->assertJsonPath('data.gambar', $foto);
    }

    public function test_nama_dobel_bahan_dobel_dan_harga_kosong_ditolak(): void
    {
        $this->post('/api/admin/layanan', $this->isian())->assertCreated();

        $this->postJson('/api/admin/layanan', $this->isian([
            'harga_dasar' => 0,
            'bahan'       => [['nama' => 'Drill', 'selisih' => 0], ['nama' => 'drill', 'selisih' => -5]],
            'tambahan'    => ['tidak_ada'],
        ]))->assertStatus(422)->assertJsonValidationErrors([
            'nama_layanan', 'harga_dasar', 'bahan.0.nama', 'bahan.1.selisih', 'tambahan.0',
        ]);
        $this->postJson('/api/admin/layanan', $this->isian(['nama_layanan' => 'Lain', 'bahan' => 'rusak']))
            ->assertJsonValidationErrors(['bahan' => 'Isi 1 sampai 20 bahan.']);
    }

    public function test_harga_bawaan_terisi_saat_seeder_dijalankan(): void
    {
        $this->seed();
        $this->assertSame(0, Layanan::whereNull('harga_dasar')->orWhereNull('bahan')->count());
        $this->assertSame(95000, Layanan::where('nama_layanan', 'Kemeja PDH & PDL Instansi')->value('harga_dasar'));
    }
}
