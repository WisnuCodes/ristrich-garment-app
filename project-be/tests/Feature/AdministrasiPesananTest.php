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

    private const KOSONG = [
        'harga_final' => null, 'dp_tanggal' => null, 'lunas_tanggal' => null,
        'ekspedisi' => null, 'nomor_resi_ekspedisi' => null, 'dikirim_tanggal' => null,
        'diterima_tanggal' => null,
    ];

    private function pesan(User $pelanggan, array $data = [])
    {
        return $this->actingAs($pelanggan, 'sanctum')->postJson('/api/pemesanan', $data + [
            'kategori_pakaian' => 'Kemeja uji',
            'jenis_bahan' => 'Kain uji',
            'warna_kain' => 'Navy',
            'rincian_ukuran' => ['S' => 24],
            'metode_pengiriman' => 'kirim',
            'nama_penerima' => 'Rina',
            'telepon_penerima' => '0812-1111-2222',
            'alamat_pengiriman' => 'Jl. Contoh No. 5, Bandung 40111',
            'file_desain' => UploadedFile::fake()->create('desain.pdf', 10, 'application/pdf'),
        ]);
    }

    public function test_payment_and_shipping_are_recorded_in_order(): void
    {
        Storage::fake('local');
        $this->travelTo('2026-12-24 05:00:00');
        $pelanggan = User::factory()->create(['role' => 'pelanggan']);
        $admin = User::factory()->create(['role' => 'admin']);
        $id = $this->pesan($pelanggan)->assertCreated()->assertJsonPath('data.tagihan', null)->json('data.id');
        $url = "/api/admin/pesanan/{$id}/administrasi";

        $this->patchJson($url, self::KOSONG)->assertForbidden();
        $this->actingAs($admin, 'sanctum');
        $this->patchJson($url, ['dp_tanggal' => '2026-12-24'] + self::KOSONG)->assertJsonValidationErrors('harga_final');
        $this->patchJson($url, ['harga_final' => 1001] + self::KOSONG)->assertOk()
            ->assertJsonPath('data.tagihan.status', 'Menunggu DP')->assertJsonPath('data.tagihan.dp_nominal', 501)
            ->assertJsonPath('data.tagihan.sisa', 1001);

        $dp = ['harga_final' => 1001, 'dp_tanggal' => '2026-12-24'] + self::KOSONG;
        $this->patchJson($url, $dp)->assertOk()->assertJsonPath('data.tagihan.sisa', 500);
        $this->patchJson($url, ['harga_final' => 2000] + $dp)->assertOk()
            ->assertJsonPath('data.tagihan.dp_nominal', 501)->assertJsonPath('data.tagihan.sisa', 1499);
        $this->patchJson($url, ['harga_final' => 400] + $dp)->assertUnprocessable();
        $this->patchJson($url, ['lunas_tanggal' => '2026-12-23'] + $dp)->assertJsonValidationErrors('lunas_tanggal');
        $this->patchJson($url, ['dp_tanggal' => '2026-12-25'] + $dp)->assertJsonValidationErrors('dp_tanggal');

        $kirim = ['lunas_tanggal' => '2026-12-24', 'ekspedisi' => 'JNE', 'nomor_resi_ekspedisi' => 'JNE999', 'dikirim_tanggal' => '2026-12-24'] + $dp;
        $this->patchJson($url, $kirim)->assertUnprocessable();
        Pemesanan::find($id)->update(['status_pemesanan' => 'Selesai']);
        $this->patchJson($url, $kirim)->assertOk()
            ->assertJsonPath('data.tagihan.status', 'Lunas')->assertJsonPath('data.tagihan.sisa', 0);

        $this->patchJson($url, ['diterima_tanggal' => '2026-12-24', 'ekspedisi' => null, 'nomor_resi_ekspedisi' => null, 'dikirim_tanggal' => null] + $kirim)
            ->assertUnprocessable();
        $this->travelTo('2026-12-26 05:00:00');
        $this->patchJson($url, ['diterima_tanggal' => '2026-12-23'] + $kirim)->assertJsonValidationErrors('diterima_tanggal');
        \Illuminate\Support\Facades\Event::fake([\App\Events\OrderStatusUpdated::class]);
        $this->patchJson($url, ['diterima_tanggal' => '2026-12-26'] + $kirim)->assertOk();
        \Illuminate\Support\Facades\Event::assertDispatched(\App\Events\OrderStatusUpdated::class);

        $lacak = $this->getJson('/api/tracking/' . Pemesanan::find($id)->kode_resi)->assertOk()
            ->assertJsonPath('data.ekspedisi', 'JNE')->assertJsonPath('data.diterima_tanggal', '2026-12-26')->getContent();
        foreach (['Jl. Contoh', '0812-1111', 'Rina', 'JNE999', 'tagihan'] as $rahasia) {
            $this->assertStringNotContainsString($rahasia, $lacak);
        }
    }

    public function test_delivery_needs_an_address_and_pickup_ignores_it(): void
    {
        Storage::fake('local');
        $pelanggan = User::factory()->create(['role' => 'pelanggan']);

        $this->pesan($pelanggan, ['alamat_pengiriman' => ''])->assertJsonValidationErrors('alamat_pengiriman');
        $this->pesan($pelanggan, ['metode_pengiriman' => null])->assertJsonValidationErrors('metode_pengiriman');
        $this->pesan($pelanggan, ['metode_pengiriman' => 'ambil'])->assertCreated()
            ->assertJsonPath('data.alamat_pengiriman', null);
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
