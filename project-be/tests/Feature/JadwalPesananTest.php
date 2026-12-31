<?php

namespace Tests\Feature;

use App\Models\Layanan;
use App\Models\Pemesanan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use PHPUnit\Framework\Attributes\DataProvider;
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
            'metode_pengiriman' => 'ambil',
            'rincian_ukuran' => ['S' => 24],
            'total_pcs' => 24,
            'file_desain' => 'mockups/rahasia.png',
            'status_pemesanan' => Pemesanan::PENDING,
        ]);
    }

    public static function hariKerja(): array
    {
        return [
            'melewati dua hari Minggu' => ['2026-12-24', 14, '2027-01-09'],
            'Sabtu ke Senin' => ['2026-12-26', 1, '2026-12-28'],
            'disetujui hari Minggu' => ['2026-12-27', 6, '2027-01-02'],
            'Senin ke Sabtu' => ['2026-12-28', 5, '2027-01-02'],
        ];
    }

    #[DataProvider('hariKerja')]
    public function test_target_counts_monday_to_saturday(string $mulai, int $hari, string $target): void
    {
        $this->travelTo("{$mulai} 05:00:00");
        $pesanan = $this->pesanan();
        $pesanan->layanan->update(['estimasi_hari' => $hari]);

        $this->assertSame($target, $pesanan->fresh()->usulanTarget());
    }

    public function test_approval_sets_target_and_delay_needs_a_reason(): void
    {
        $this->travelTo('2026-12-24 05:00:00');
        $pesanan = $this->pesanan();
        $url = "/api/admin/pesanan/{$pesanan->id}/status";
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum');

        $this->getJson("/api/admin/pesanan/{$pesanan->id}")->assertJsonPath('data.usulan_target', '2027-01-09');
        $this->patchJson($url, ['status_pemesanan' => 'Pesanan Diterima'])
            ->assertOk()->assertJsonPath('data.target_selesai', '2027-01-09');

        $this->travelTo('2026-12-28 05:00:00');
        $mundur = ['status_pemesanan' => 'Antrean Produksi', 'target_selesai' => '2027-01-12'];
        $this->patchJson($url, $mundur)->assertJsonValidationErrors('alasan_target');
        $this->assertSame('Pesanan Diterima', $pesanan->fresh()->status_pemesanan);
        $this->patchJson($url, $mundur + ['alasan_target' => 'Kain terlambat datang'])->assertOk();
        $this->patchJson($url, ['status_pemesanan' => 'Antrean Produksi', 'target_selesai' => '2026-12-01'])
            ->assertJsonValidationErrors('target_selesai');

        $this->travelTo('2026-12-30 05:00:00');
        $this->patchJson($url, ['status_pemesanan' => 'QC & Finishing', 'target_selesai' => '2027-01-12'])->assertOk();

        $lacak = $this->getJson('/api/tracking/RG-2026-7001')->assertOk()
            ->assertJsonPath('data.target_selesai', '2027-01-12')
            ->assertJsonPath('data.alasan_target', 'Kain terlambat datang')
            ->assertJsonPath('data.timeline.2.tanggal', null)
            ->assertJsonPath('data.timeline.4.tanggal', null);
        $this->assertStringStartsWith('2026-12-24', $lacak->json('data.timeline.0.tanggal'));
        $this->assertStringStartsWith('2026-12-28', $lacak->json('data.timeline.1.tanggal'));
        $this->assertStringStartsWith('2026-12-30', $lacak->json('data.timeline.3.tanggal'));

        $this->patchJson($url, ['status_pemesanan' => 'Dibatalkan', 'alasan_batal' => 'Uji pembatalan'])->assertOk();
        $ulang = $this->patchJson($url, ['status_pemesanan' => 'Pesanan Diterima'])->assertOk()
            ->assertJsonPath('data.alasan_target', null)->assertJsonPath('data.timeline.1.tanggal', null);
        $this->assertStringStartsWith('2026-12-30', $ulang->json('data.timeline.0.tanggal'));
    }

    public function test_target_moves_earlier_when_production_is_ahead(): void
    {
        $this->travelTo('2026-12-24 05:00:00');
        $pesanan = $this->pesanan();
        $url = "/api/admin/pesanan/{$pesanan->id}/status";
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum');
        $this->patchJson($url, ['status_pemesanan' => 'Pesanan Diterima'])->assertOk()
            ->assertJsonPath('data.target_selesai', '2027-01-09')
            ->assertJsonPath('data.target_maju', ['Sedang Dipotong & Dijahit' => '2027-01-05', 'QC & Finishing' => '2026-12-28']);

        $this->travelTo('2026-12-26 05:00:00');
        $this->patchJson($url, ['status_pemesanan' => 'Sedang Dipotong & Dijahit'])->assertOk()
            ->assertJsonPath('data.target_selesai', '2027-01-07');

        $this->travelTo('2027-01-06 05:00:00');
        $this->patchJson($url, ['status_pemesanan' => 'QC & Finishing'])->assertOk()
            ->assertJsonPath('data.target_selesai', '2027-01-07');
        $this->patchJson($url, ['status_pemesanan' => 'Sedang Dipotong & Dijahit'])->assertOk()
            ->assertJsonPath('data.target_selesai', '2027-01-07');
    }

    public function test_public_tracking_and_broadcast_hide_design_and_price(): void
    {
        $pesanan = $this->pesanan(['estimasi_total' => 2400000]);

        $lacak = $this->getJson('/api/tracking/RG-2026-7001')->assertOk()->assertJsonPath('data.estimasi_hari', 14);
        $siaran = json_encode((new \App\Events\OrderStatusUpdated($pesanan))->broadcastWith());
        foreach ([$lacak->getContent(), $siaran] as $publik) {
            $this->assertStringNotContainsString('rahasia', $publik);
            $this->assertStringNotContainsString('2400000', $publik);
        }

        $this->actingAs($pesanan->user, 'sanctum')->getJson('/api/pemesanan')->assertOk()
            ->assertJsonPath('data.0.estimasi_total', 2400000)
            ->assertJsonPath('data.0.file_desain', 'rahasia.png');
    }

    public function test_order_below_service_minimum_is_rejected(): void
    {
        Storage::fake('local');
        $pesanan = $this->pesanan();
        $data = [
            'kategori_pakaian' => 'Kemeja PDH',
            'jenis_bahan' => 'Kain uji',
            'warna_kain' => 'Navy',
            'metode_pengiriman' => 'ambil',
            'rincian_ukuran' => ['S' => 23],
            'file_desain' => UploadedFile::fake()->create('desain.pdf', 100, 'application/pdf'),
        ];
        $this->actingAs($pesanan->user, 'sanctum');

        $this->postJson('/api/pemesanan', $data)->assertJsonValidationErrors('rincian_ukuran');
        $data['rincian_ukuran'] = ['S' => 20, 'M' => 4];
        $this->postJson('/api/pemesanan', $data)->assertCreated();
    }

    public function test_admin_filters_orders_by_jakarta_date(): void
    {
        // 17.00 UTC sudah masuk hari berikutnya di Jakarta.
        foreach (['2026-12-09 16:59:59', '2026-12-09 17:00:00', '2026-12-10 16:59:59', '2026-12-10 17:00:00'] as $i => $waktu) {
            $this->pesanan(['kode_resi' => "RG-2026-800{$i}"])->forceFill(['created_at' => $waktu])->save();
        }
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum');
        $kode = fn (string $query) => collect($this->getJson("/api/admin/pesanan?{$query}")->assertOk()->json('data'))->pluck('kode_resi')->sort()->values()->all();

        $this->assertSame(['RG-2026-8001', 'RG-2026-8002'], $kode('dari=2026-12-10&sampai=2026-12-10'));
        $this->assertSame(['RG-2026-8001', 'RG-2026-8002', 'RG-2026-8003'], $kode('dari=2026-12-10&sampai='));
        $this->assertSame(['RG-2026-8000'], $kode('sampai=2026-12-09'));
        $this->getJson('/api/admin/pesanan?dari=2026-12-10&sampai=2026-12-09')->assertUnprocessable();
        $this->getJson('/api/admin/pesanan?dari=kemarin')->assertUnprocessable();
    }

    public function test_calendar_lists_the_month_and_every_overdue_order(): void
    {
        // Di Jakarta sudah 11 Desember.
        $this->travelTo('2026-12-10 18:00:00');
        foreach ([
            ['2026-11-30', 'QC & Finishing'], ['2026-12-01', 'Selesai'], ['2026-12-10', 'Antrean Produksi'],
            ['2026-12-11', 'Pesanan Diterima'], ['2026-12-31', 'Pesanan Diterima'], ['2027-01-01', 'Pesanan Diterima'],
            ['2026-12-15', 'Dibatalkan'], [null, Pemesanan::PENDING],
        ] as $i => [$target, $status]) {
            $this->pesanan(['kode_resi' => "RG-2026-900{$i}", 'status_pemesanan' => $status])->forceFill(['target_selesai' => $target])->save();
        }

        $this->actingAs(User::factory()->create(['role' => 'pelanggan']), 'sanctum')->getJson('/api/admin/kalender?bulan=2026-12')->assertForbidden();
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum');
        $this->getJson('/api/admin/kalender?bulan=2026-13')->assertUnprocessable();
        $data = $this->getJson('/api/admin/kalender?bulan=2026-12')->assertOk()->assertJsonPath('data.hari_ini', '2026-12-11')->json('data');

        $this->assertSame(['RG-2026-9001', 'RG-2026-9002', 'RG-2026-9003', 'RG-2026-9004'], array_column($data['pesanan'], 'kode_resi'));
        $this->assertSame([false, true, false, false], array_column($data['pesanan'], 'terlambat'));
        $this->assertSame(['RG-2026-9000', 'RG-2026-9002'], array_column($data['terlambat'], 'kode_resi'));
    }
}
