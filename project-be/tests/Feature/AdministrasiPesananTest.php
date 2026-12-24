<?php

namespace Tests\Feature;

use App\Models\Pemesanan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class AdministrasiPesananTest extends TestCase
{
    use RefreshDatabase;

    private function pesan(User $pelanggan, array $data = [])
    {
        return $this->actingAs($pelanggan, 'sanctum')->postJson('/api/pemesanan', $data + [
            'kategori_pakaian' => 'Kemeja uji',
            'jenis_bahan' => 'Kain uji',
            'warna_kain' => 'Navy',
            'rincian_ukuran' => ['S' => 24],
            'file_desain' => UploadedFile::fake()->create('desain.pdf', 10, 'application/pdf'),
        ]);
    }

    public function test_design_is_private_to_owner_and_admin(): void
    {
        Storage::fake('local');
        Storage::fake('public');
        $pemilik = User::factory()->create(['role' => 'pelanggan']);
        $id = $this->pesan($pemilik)->assertCreated()->json('data.id');
        $file = Pemesanan::find($id)->file_desain;
        Storage::disk('public')->assertMissing($file);

        $this->get("/api/pemesanan/{$id}/desain")->assertOk()->assertDownload();
        $this->actingAs(User::factory()->create(['role' => 'pelanggan']), 'sanctum')
            ->getJson("/api/pemesanan/{$id}/desain")->assertNotFound();
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum')
            ->get("/api/admin/pesanan/{$id}/download-desain")->assertOk()->assertDownload();
        $this->app['auth']->forgetGuards();
        $this->getJson("/api/pemesanan/{$id}/desain")->assertUnauthorized();
        $this->get('/storage/' . $file)->assertForbidden();

        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum')->deleteJson("/api/admin/pesanan/{$id}")->assertOk();
        Storage::disk('local')->assertMissing($file);
    }
}
