<?php

namespace Tests\Feature;

use App\Models\KlaimGaransi;
use App\Models\Pemesanan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class GaransiTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $rina;

    private Pemesanan $pesanan;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->admin = User::factory()->create(['role' => 'admin']);
        $this->rina = User::factory()->create(['role' => 'pelanggan', 'name' => 'Rina']);
        $this->pesanan = Pemesanan::create([
            'kode_resi' => 'RG-2026-0001', 'user_id' => $this->rina->id, 'kategori_pakaian' => 'Kemeja uji',
            'jenis_bahan' => 'Kain uji', 'warna_kain' => 'Navy', 'file_desain' => 'mockups/uji.pdf', 'rincian_ukuran' => ['S' => 24],
            'total_pcs' => 24, 'status_pemesanan' => 'Selesai', 'metode_pengiriman' => 'kirim', 'dikirim_tanggal' => '2026-12-20',
        ]);
    }

    private function klaim(array $data = [])
    {
        return $this->actingAs($this->rina, 'sanctum')->post("/api/pemesanan/{$this->pesanan->id}/garansi", $data + [
            'masalah' => 'Jahitan lepas', 'jumlah_pcs' => 3, 'keterangan' => 'Jahitan ketiak lepas di tiga kemeja.',
            'foto' => [UploadedFile::fake()->image('a.jpg'), UploadedFile::fake()->image('b.png')],
        ], ['Accept' => 'application/json']);
    }

    public function test_claim_goes_from_customer_to_admin_and_back(): void
    {
        $id = $this->klaim()->assertCreated()->assertJsonPath('data.status', KlaimGaransi::DIPERIKSA)->json('data.id');
        $this->klaim()->assertUnprocessable();
        $this->getJson('/api/pemesanan')->assertJsonPath('data.0.bisa_klaim', false)->assertJsonPath('data.0.garansi.0.jumlah_foto', 2);
        $this->get("/api/garansi/{$id}/foto/1")->assertOk();
        $this->getJson("/api/garansi/{$id}/foto/2")->assertNotFound();
        $this->getJson('/api/admin/garansi')->assertForbidden();
        $this->patchJson("/api/admin/garansi/{$id}", ['status' => 'Selesai'])->assertForbidden();

        $url = "/api/admin/garansi/{$id}";
        $this->actingAs($this->admin, 'sanctum')->getJson('/api/kabar')->assertJsonPath('data.notifikasi.0.tautan', "/admin/garansi?buka={$id}");
        $this->getJson('/api/admin/garansi')->assertJsonPath('data.0.pesanan.pelanggan', 'Rina');
        $this->patchJson($url, ['status' => 'Selesai'])->assertConflict();
        $this->patchJson($url, ['status' => 'Disetujui'])->assertJsonValidationErrors('tanggapan');
        $this->patchJson($url, ['status' => 'Disetujui', 'tanggapan' => 'Kirim tiga kemeja itu ke workshop.'])->assertOk();
        $this->patchJson($url, ['status' => 'Ditolak', 'tanggapan' => 'Tidak jadi disetujui.'])->assertConflict();
        $this->patchJson($url, ['status' => 'Selesai'])->assertOk()->assertJsonPath('data.tanggapan', 'Kirim tiga kemeja itu ke workshop.');

        $this->actingAs($this->rina, 'sanctum')->getJson('/api/kabar')->assertJsonPath('data.belum_dibaca', 2);
        $this->getJson('/api/pemesanan')->assertJsonPath('data.0.bisa_klaim', true);
    }

    public function test_claim_input_and_eligibility(): void
    {
        $this->klaim(['jumlah_pcs' => 25])->assertJsonValidationErrors('jumlah_pcs');
        $this->klaim(['foto' => []])->assertJsonValidationErrors('foto');
        $this->klaim(['foto' => [UploadedFile::fake()->create('a.pdf', 5, 'application/pdf')]])->assertJsonValidationErrors('foto.0');
        $this->pesanan->update(['dikirim_tanggal' => null]);
        $this->klaim()->assertUnprocessable();
        $this->pesanan->update(['status_pemesanan' => 'QC & Finishing', 'metode_pengiriman' => 'ambil']);
        $this->klaim()->assertUnprocessable();
        $this->assertSame(0, KlaimGaransi::count());
    }

    public function test_other_customers_cannot_claim_or_see_photos(): void
    {
        $id = $this->klaim()->json('data.id');
        $this->actingAs(User::factory()->create(['role' => 'pelanggan']), 'sanctum');
        $this->getJson("/api/garansi/{$id}/foto/0")->assertNotFound();
        $this->postJson("/api/pemesanan/{$this->pesanan->id}/garansi")->assertNotFound();
    }
}
