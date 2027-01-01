<?php

namespace Tests\Feature;

use App\Models\Pemesanan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\View;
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
            'metode_pengiriman' => 'kirim',
            'nama_penerima' => 'Rina',
            'telepon_penerima' => '0812-1111-2222',
            'alamat_pengiriman' => 'Jl. Contoh No. 5, Bandung 40111',
            'file_desain' => UploadedFile::fake()->create('desain.pdf', 10, 'application/pdf'),
        ]);
    }

    public function test_payment_is_recorded_at_any_production_stage(): void
    {
        Storage::fake('local');
        $this->travelTo('2026-12-24 05:00:00');
        $id = $this->pesan(User::factory()->create(['role' => 'pelanggan']))->assertCreated()
            ->assertJsonPath('data.tagihan', null)->json('data.id');
        $url = "/api/admin/pesanan/{$id}/pembayaran";
        $harga = ['harga_final' => 1001, 'dp_tanggal' => null, 'lunas_tanggal' => null];
        $dp = ['dp_tanggal' => '2026-12-24'] + $harga;

        $this->patchJson($url, $harga)->assertForbidden();
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum');
        $this->patchJson('/api/admin/pesanan/999999/pembayaran', $harga)->assertNotFound();
        $this->patchJson($url, ['harga_final' => null] + $dp)->assertJsonValidationErrors('harga_final');
        $this->patchJson($url, $harga)->assertOk()
            ->assertJsonPath('data.tagihan.status', 'Menunggu DP')->assertJsonPath('data.tagihan.dp_nominal', 501)
            ->assertJsonPath('data.tagihan.sisa', 1001);
        $this->patchJson($url, $dp)->assertOk()->assertJsonPath('data.tagihan.sisa', 500);
        $this->patchJson($url, ['harga_final' => 2000] + $dp)->assertOk()
            ->assertJsonPath('data.tagihan.dp_nominal', 501)->assertJsonPath('data.tagihan.sisa', 1499);
        $this->patchJson($url, ['harga_final' => 400] + $dp)->assertUnprocessable();
        $this->patchJson($url, ['lunas_tanggal' => '2026-12-23'] + $dp)->assertJsonValidationErrors('lunas_tanggal');
        $this->patchJson($url, ['dp_tanggal' => '2026-12-25'] + $dp)->assertJsonValidationErrors('dp_tanggal');
        $this->patchJson($url, ['lunas_tanggal' => '2026-12-24'] + $harga)->assertOk()
            ->assertJsonPath('data.tagihan.status', 'Lunas')->assertJsonPath('data.tagihan.sisa', 0);

        Pemesanan::find($id)->update(['status_pemesanan' => 'Dibatalkan']);
        $this->patchJson($url, $harga)->assertUnprocessable();
    }

    public function test_shipping_opens_after_production_and_leaves_payment_alone(): void
    {
        Storage::fake('local');
        $this->travelTo('2026-12-24 05:00:00');
        $id = $this->pesan(User::factory()->create(['role' => 'pelanggan']))->assertCreated()->json('data.id');
        $url = "/api/admin/pesanan/{$id}/pengiriman";
        $kirim = ['ekspedisi' => 'JNE', 'nomor_resi_ekspedisi' => 'JNE999', 'dikirim_tanggal' => '2026-12-24', 'diterima_tanggal' => null];

        $this->patchJson($url, $kirim)->assertForbidden();
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum');
        $this->patchJson($url, $kirim)->assertUnprocessable();
        Pemesanan::find($id)->update(['status_pemesanan' => 'Selesai', 'harga_final' => 1001, 'dp_nominal' => 501, 'dp_tanggal' => '2026-12-24']);
        $this->patchJson($url, ['dikirim_tanggal' => '2026-12-26'] + $kirim)->assertJsonValidationErrors('dikirim_tanggal');
        $this->patchJson($url, $kirim)->assertOk()
            ->assertJsonPath('data.tagihan.status', 'DP diterima')->assertJsonPath('data.tagihan.sisa', 500);
        $this->patchJson($url, ['ekspedisi' => null, 'nomor_resi_ekspedisi' => null, 'dikirim_tanggal' => null, 'diterima_tanggal' => '2026-12-24'])
            ->assertUnprocessable();

        $this->travelTo('2026-12-26 05:00:00');
        $this->patchJson($url, ['diterima_tanggal' => '2026-12-23'] + $kirim)->assertJsonValidationErrors('diterima_tanggal');
        \Illuminate\Support\Facades\Event::fake([\App\Events\OrderStatusUpdated::class]);
        $this->patchJson($url, ['diterima_tanggal' => '2026-12-26'] + $kirim)->assertOk();
        \Illuminate\Support\Facades\Event::assertDispatched(\App\Events\OrderStatusUpdated::class,
            fn ($event) => !str_contains(json_encode($event->broadcastWith()), 'JNE999'));

        $lacak = $this->getJson('/api/tracking/' . Pemesanan::find($id)->kode_resi)->assertOk()
            ->assertJsonPath('data.ekspedisi', 'JNE')->assertJsonPath('data.nomor_resi_ekspedisi', 'JNE999')->assertJsonPath('data.diterima_tanggal', '2026-12-26')->getContent();
        foreach (['Jl. Contoh', '0812-1111', 'Rina', 'tagihan'] as $rahasia) {
            $this->assertStringNotContainsString($rahasia, $lacak);
        }

        Pemesanan::find($id)->update(['status_pemesanan' => 'QC & Finishing']);
        $this->getJson('/api/tracking/' . Pemesanan::find($id)->kode_resi)->assertJsonPath('data.nomor_resi_ekspedisi', null);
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

    }

    public function test_only_unpaid_pending_or_cancelled_orders_can_be_deleted(): void
    {
        Storage::fake('local');
        $id = $this->pesan(User::factory()->create(['role' => 'pelanggan']))->assertCreated()
            ->assertJsonPath('data.alasan_tidak_dihapus', null)->json('data.id');
        $pesanan = Pemesanan::find($id);
        $url = "/api/admin/pesanan/{$id}";
        $this->deleteJson($url)->assertForbidden();
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum');

        foreach (['Pesanan Diterima', 'Antrean Produksi', 'Sedang Dipotong & Dijahit', 'QC & Finishing', 'Selesai'] as $status) {
            $pesanan->update(['status_pemesanan' => $status]);
            $this->deleteJson($url)->assertUnprocessable();
            $this->getJson($url)->assertJsonPath('data.alasan_tidak_dihapus', $status === 'Selesai' ? 'Pesanan selesai disimpan sebagai catatan usaha.' : 'Batalkan pesanan ini dulu.');
        }
        $pesanan->update(['status_pemesanan' => 'Dibatalkan', 'harga_final' => 1000, 'dp_nominal' => 500, 'dp_tanggal' => '2026-12-01']);
        $this->deleteJson($url)->assertUnprocessable()->assertJsonPath('message', 'Pesanan tidak bisa dihapus. Sudah ada pembayaran yang tercatat.');
        Storage::disk('local')->assertExists($pesanan->file_desain);
        $this->assertModelExists($pesanan);

        $pesanan->update(['dp_nominal' => null, 'dp_tanggal' => null]);
        $this->deleteJson($url)->assertOk();
        $this->assertModelMissing($pesanan);
        Storage::disk('local')->assertMissing($pesanan->file_desain);
    }

    public function test_reapproved_order_starts_without_old_shipping_but_keeps_payment(): void
    {
        Storage::fake('local');
        $id = $this->pesan(User::factory()->create(['role' => 'pelanggan']))->assertCreated()->json('data.id');
        Pemesanan::find($id)->update([
            'status_pemesanan' => 'Dibatalkan', 'harga_final' => 1000, 'lunas_tanggal' => '2026-12-20',
            'ekspedisi' => 'JNE', 'nomor_resi_ekspedisi' => '123',
            'dikirim_tanggal' => '2026-12-21', 'diterima_tanggal' => '2026-12-22',
        ]);

        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum')
            ->patchJson("/api/admin/pesanan/{$id}/status", ['status_pemesanan' => 'Pesanan Diterima'])->assertOk()
            ->assertJsonPath('data.tagihan.status', 'Lunas');

        $this->assertDatabaseHas('pemesanan', [
            'id' => $id, 'ekspedisi' => null, 'nomor_resi_ekspedisi' => null,
            'dikirim_tanggal' => null, 'diterima_tanggal' => null,
        ]);
    }

    public function test_invoice_and_receipts_follow_payment_and_stay_private(): void
    {
        Storage::fake('local');
        $pemilik = User::factory()->create(['role' => 'pelanggan']);
        $id = $this->pesan($pemilik)->assertCreated()->json('data.id');
        $pesanan = Pemesanan::find($id);
        $pesanan->update(['kode_resi' => 'RG-2026-0007']);
        $unduh = fn (string $jenis) => $this->get("/api/pemesanan/{$id}/dokumen/{$jenis}");
        $unduh('invoice')->assertNotFound();

        $pesanan->update(['harga_final' => 1001, 'status_pemesanan' => 'Pesanan Diterima']);
        $pdf = $unduh('invoice')->assertOk()->assertHeader('Content-Type', 'application/pdf')->assertDownload('INV-2026-0007.pdf');
        $this->assertStringStartsWith('%PDF', $pdf->getContent());
        $this->assertStringContainsString('Poppins', $pdf->getContent());
        $unduh('kuitansi-dp')->assertNotFound();
        $unduh('lainnya')->assertNotFound();

        $pesanan->update(['dp_nominal' => 501, 'dp_tanggal' => '2026-12-01', 'lunas_tanggal' => '2026-12-20']);
        $lunas = null;
        View::composer('dokumen.kuitansi', function ($view) use (&$lunas) {
            $lunas = $view->getData();
        });
        $unduh('kuitansi-dp')->assertOk();
        $this->assertSame([501, 'Lima ratus satu rupiah'], [$lunas['nominal'], $lunas['terbilang']]);
        $unduh('kuitansi-lunas')->assertOk();
        $this->assertSame([500, 'Pelunasan'], [$lunas['nominal'], $lunas['untuk']]);

        $pesanan->update(['status_pemesanan' => 'Dibatalkan']);
        $unduh('invoice')->assertNotFound();
        $unduh('kuitansi-dp')->assertOk();

        $this->actingAs(User::factory()->create(['role' => 'pelanggan']), 'sanctum');
        $unduh('kuitansi-dp')->assertNotFound();
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum')
            ->get("/api/admin/pesanan/{$id}/dokumen/kuitansi-dp")->assertOk();
    }
}
