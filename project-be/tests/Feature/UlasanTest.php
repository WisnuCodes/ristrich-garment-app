<?php

namespace Tests\Feature;

use App\Models\Pemesanan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UlasanTest extends TestCase
{
    use RefreshDatabase;

    private User $rina;

    protected function setUp(): void
    {
        parent::setUp();
        $this->rina = User::factory()->create(['role' => 'pelanggan', 'name' => 'Rina Akun']);
    }

    private function pesanan(string $status = 'Selesai'): Pemesanan
    {
        static $n = 0;

        return Pemesanan::create([
            'kode_resi' => sprintf('RG-2026-%04d', ++$n), 'user_id' => $this->rina->id, 'kategori_pakaian' => 'Kemeja uji',
            'jenis_bahan' => 'Kain uji', 'warna_kain' => 'Navy', 'file_desain' => 'mockups/uji.pdf', 'rincian_ukuran' => ['S' => 24],
            'total_pcs' => 24, 'status_pemesanan' => $status, 'metode_pengiriman' => 'ambil',
        ]);
    }

    private function ulas(Pemesanan $pesanan, array $data = [])
    {
        return $this->actingAs($this->rina, 'sanctum')->postJson("/api/pemesanan/{$pesanan->id}/ulasan", $data + [
            'nilai' => 5, 'isi' => 'Jahitan rapi dan tepat waktu.', 'nama_tampil' => 'Rina',
        ]);
    }

    public function test_only_finished_own_orders_can_be_reviewed(): void
    {
        $this->ulas($this->pesanan('QC & Finishing'))->assertUnprocessable();
        $pesanan = $this->pesanan();
        $this->ulas($pesanan, ['nilai' => 6])->assertJsonValidationErrors('nilai');
        $this->actingAs(User::factory()->create(['role' => 'pelanggan']), 'sanctum')
            ->postJson("/api/pemesanan/{$pesanan->id}/ulasan", [])->assertNotFound();
    }

    public function test_public_summary_hides_private_data_and_hidden_reviews(): void
    {
        $pesanan = $this->pesanan();
        $this->ulas($pesanan)->assertCreated();
        $this->ulas($pesanan, ['nilai' => 4])->assertOk();
        $id = $this->ulas($this->pesanan(), ['nilai' => 1])->assertCreated()->json('data.id');

        $publik = $this->getJson('/api/ulasan')->assertOk()->assertJsonPath('meta.total', 2)->assertJsonPath('meta.rata_rata', 2.5)
            ->assertJsonPath('data.1.nama_tampil', 'Rina')->assertJsonPath('data.1.kategori_pakaian', 'Kemeja uji');
        $this->assertStringNotContainsString('RG-2026', $publik->content());
        $this->assertStringNotContainsString('Rina Akun', $publik->content());

        $this->patchJson("/api/admin/ulasan/{$id}", ['tampil' => false])->assertForbidden();
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum');
        $this->patchJson("/api/admin/ulasan/{$id}", ['tampil' => false, 'balasan' => 'Mohon maaf, kami perbaiki.'])->assertOk()->assertJsonPath('data.tampil', false);
        $this->getJson('/api/admin/ulasan')->assertJsonPath('meta.total', 2)->assertJsonPath('data.0.pelanggan', 'Rina Akun')
            ->assertJsonPath('data.0.warna_kain', 'Navy')->assertJsonPath('meta.rata_rata', 4)
            ->assertJsonPath('meta.jumlah', ['semua' => 2, 'perlu' => 1, 'dibalas' => 1, 'sembunyi' => 1]);
        $this->getJson('/api/admin/ulasan?saring=sembunyi')->assertJsonPath('meta.total', 1)->assertJsonPath('data.0.id', $id);
        $this->getJson('/api/admin/ulasan?saring=perlu')->assertJsonPath('meta.total', 1)->assertJsonPath('data.0.balasan', null);
        $this->getJson('/api/ulasan')->assertJsonPath('meta.total', 1)->assertJsonPath('meta.rata_rata', 4);

        // Ulasan yang disembunyikan tetap tersembunyi walau pelanggan mengubahnya.
        $this->ulas(Pemesanan::latest('id')->first(), ['nilai' => 5])->assertOk();
        $this->getJson('/api/ulasan')->assertJsonPath('meta.total', 1);
        $this->getJson('/api/kabar')->assertJsonPath('data.notifikasi.0.isi', 'Mohon maaf, kami perbaiki.');
    }
}
