<?php

namespace Tests\Feature;

use App\Events\KabarPribadi;
use App\Models\Pemesanan;
use App\Models\StokBahan;
use App\Models\User;
use Database\Seeders\StokBahanSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class StokBahanTest extends TestCase
{
    use RefreshDatabase;

    public function test_seeder_fills_every_size_without_overwriting_admin_stock(): void
    {
        $manual = ['S' => 0, 'M' => 3, 'L' => 0, 'XL' => 0, 'XXL' => 0, '3XL' => 0];
        [$perSize, $total] = StokBahan::orderBy('id')->take(2)->get();
        $perSize->forceFill(['ukuran' => $manual, 'tersedia' => 3])->save();
        $total->forceFill(['tersedia' => 99])->save();

        $this->seed(StokBahanSeeder::class);
        $seeded = StokBahan::orderBy('id')->get();
        $this->seed(StokBahanSeeder::class);

        $this->assertEquals($seeded->toArray(), StokBahan::orderBy('id')->get()->toArray());
        $this->assertEquals($manual, $perSize->fresh()->ukuran);
        $this->assertSame(99, $total->fresh()->tersedia);
        foreach ($seeded->skip(1) as $item) {
            $this->assertEqualsCanonicalizing(StokBahan::SIZES, array_keys($item->ukuran));
            $this->assertGreaterThan(0, min($item->ukuran));
            $this->assertSame($item->tersedia, array_sum($item->ukuran));
        }
    }

    public function test_stock_is_checked_deducted_and_restored_by_size(): void
    {
        Storage::fake('local');
        $admin = User::factory()->create(['role' => 'admin']);
        $customer = User::factory()->create(['role' => 'pelanggan']);
        $item = DB::table('stok_bahan')->first();
        $url = "/api/admin/stok-bahan/{$item->id}";
        $sizes = ['S' => 2, 'M' => 10, 'L' => 0, 'XL' => 8, 'XXL' => 1, '3XL' => 5];

        $this->actingAs($admin, 'sanctum');
        $this->patchJson($url, ['ukuran' => ['S' => 5], 'versi' => 0])->assertUnprocessable();
        $this->patchJson($url, ['ukuran' => $sizes, 'versi' => 0])
            ->assertOk()->assertJsonPath('data.tersedia', 26);
        $this->patchJson($url, ['tersedia' => 500, 'versi' => 1])->assertConflict();

        $this->actingAs($customer, 'sanctum');
        $order = [
            'kategori_pakaian' => 'Kemeja PDH & PDL Instansi',
            'jenis_bahan' => $item->nama,
            'warna_kain' => 'Navy',
            'metode_pengiriman' => 'ambil',
            'rincian_ukuran' => ['S' => 3],
            'file_desain' => UploadedFile::fake()->create('desain.pdf', 100, 'application/pdf'),
        ];
        $this->postJson('/api/pemesanan', $order)->assertUnprocessable()->assertJsonValidationErrors('jenis_bahan');
        $order['rincian_ukuran'] = ['S' => 2, '3XL' => 4];
        $this->postJson('/api/pemesanan', $order)->assertCreated()->assertJsonPath('data.total_pcs', 6);
        $this->postJson('/api/pemesanan', $order)->assertCreated();
        [$first, $second] = Pemesanan::orderBy('id')->pluck('id')->all();
        $this->actingAs($admin, 'sanctum');
        $approve = ['status_pemesanan' => 'Pesanan Diterima'];
        $status = "/api/admin/pesanan/{$first}/status";
        $this->patchJson($status, $approve)->assertOk();
        $this->getJson('/api/stok-bahan')->assertJsonPath('data.0.ukuran.S', 0)
            ->assertJsonPath('data.0.ukuran.M', 10)->assertJsonPath('data.0.ukuran.3XL', 1)
            ->assertJsonPath('data.0.tersedia', 20);
        $this->patchJson("/api/admin/pesanan/{$second}/status", $approve)->assertUnprocessable();
        $this->patchJson($status, ['status_pemesanan' => 'Dibatalkan', 'alasan_batal' => 'Ganti bahan'])->assertOk();
        $this->getJson('/api/stok-bahan')->assertJsonPath('data.0.ukuran', $sizes)->assertJsonPath('data.0.tersedia', 26);
    }

    public function test_admin_edits_stock_and_customer_cannot_exceed_it(): void
    {
        Storage::fake('local');
        $customer = User::factory()->create(['role' => 'pelanggan']);
        $admin = User::factory()->create(['role' => 'admin']);
        $item = DB::table('stok_bahan')->first();
        $url = "/api/admin/stok-bahan/{$item->id}";
        $input = ['tersedia' => 24, 'versi' => 0];
        $this->actingAs($customer, 'sanctum')->patchJson($url, $input)->assertForbidden();
        $this->actingAs($admin, 'sanctum')->patchJson($url, ['tersedia' => -1, 'versi' => 0])->assertUnprocessable();
        $this->patchJson($url, $input)->assertOk();
        $this->patchJson($url, $input)->assertConflict();
        $this->actingAs($customer, 'sanctum')->getJson('/api/stok-bahan')->assertOk()
            ->assertJsonCount(21, 'data')->assertJsonPath('data.0.tersedia', 24);

        $order = [
            'kategori_pakaian' => 'Kemeja PDH & PDL Instansi',
            'jenis_bahan' => $item->nama,
            'warna_kain' => 'Navy',
            'metode_pengiriman' => 'ambil',
            'rincian_ukuran' => ['S' => 25],
            'file_desain' => UploadedFile::fake()->create('desain.pdf', 100, 'application/pdf'),
        ];
        $this->postJson('/api/pemesanan', $order)->assertUnprocessable()->assertJsonValidationErrors('jenis_bahan');
        $order['rincian_ukuran'] = ['S' => 20, 'M' => 4];
        $this->postJson('/api/pemesanan', $order)->assertCreated();
        $this->postJson('/api/pemesanan', $order)->assertCreated();
        $this->assertDatabaseHas('stok_bahan', ['id' => $item->id, 'tersedia' => 24]);

        $this->actingAs($admin, 'sanctum');
        [$first, $second] = Pemesanan::orderBy('id')->pluck('id')->all();
        $status = "/api/admin/pesanan/{$first}/status";
        $approve = ['status_pemesanan' => 'Pesanan Diterima'];
        $this->patchJson($status, $approve)->assertOk();
        $this->patchJson($status, $approve)->assertOk();
        $this->assertDatabaseHas('stok_bahan', ['id' => $item->id, 'tersedia' => 0]);
        $this->patchJson("/api/admin/pesanan/{$second}/status", $approve)->assertUnprocessable();
        $this->assertDatabaseHas('pemesanan', ['id' => $second, 'status_pemesanan' => Pemesanan::PENDING]);
        $cancel = ['status_pemesanan' => 'Dibatalkan', 'alasan_batal' => 'Perubahan desain'];
        $this->patchJson($status, $cancel)->assertOk();
        $this->patchJson($status, $cancel)->assertOk();
        $this->assertDatabaseHas('stok_bahan', ['id' => $item->id, 'tersedia' => 24, 'versi' => 3]);
    }

    public function test_admin_is_warned_once_when_stock_crosses_its_threshold(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $item = StokBahan::orderBy('id')->first();
        $url = "/api/admin/stok-bahan/{$item->id}";

        $this->actingAs($admin, 'sanctum');
        $this->patchJson($url, ['tersedia' => 100, 'batas_menipis' => -1, 'versi' => 0])->assertUnprocessable();
        $this->patchJson($url, ['tersedia' => 100, 'batas_menipis' => 80, 'versi' => 0])
            ->assertOk()->assertJsonPath('data.batas_menipis', 80)->assertJsonPath('data.menipis', false);
        $this->getJson('/api/admin/dashboard')->assertOk()->assertJsonCount(0, 'data.stok_menipis');

        $orders = collect([1, 2, 3])->map(fn ($n) => Pemesanan::create([
            'kode_resi' => "RG-2026-600{$n}", 'user_id' => User::factory()->create(['role' => 'pelanggan'])->id,
            'kategori_pakaian' => 'Kemeja PDH', 'jenis_bahan' => $item->nama, 'warna_kain' => 'Navy', 'metode_pengiriman' => 'ambil',
            'rincian_ukuran' => ['M' => 15], 'total_pcs' => 15, 'file_desain' => 'mockups/uji.png', 'status_pemesanan' => Pemesanan::PENDING,
        ]));
        $kabar = fn () => $admin->notifications()->where('data', 'like', '%menipis%')->count();
        foreach ([[85, 0], [70, 1], [55, 1]] as $i => [$sisa, $jumlah]) {
            $this->patchJson("/api/admin/pesanan/{$orders[$i]->id}/status", ['status_pemesanan' => 'Pesanan Diterima'])->assertOk();
            $this->assertSame($sisa, $item->fresh()->tersedia);
            $this->assertSame($jumlah, $kabar());
        }
        $this->getJson('/api/admin/dashboard')->assertJsonPath('data.stok_menipis.0.tersedia', 55);
    }

    public function test_a_low_or_empty_size_is_reported_even_when_the_total_is_high(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $item = StokBahan::orderBy('id')->first();
        $sizes = ['S' => 20, 'M' => 125, 'L' => 150, 'XL' => 90, 'XXL' => 50, '3XL' => 9];
        $this->actingAs($admin, 'sanctum');
        $this->patchJson("/api/admin/stok-bahan/{$item->id}", ['ukuran' => $sizes, 'batas_menipis' => 50, 'versi' => 0])
            ->assertOk()->assertJsonPath('data.menipis', false)->assertJsonPath('data.ukuran_kurang', []);

        $judul = fn () => $admin->notifications()->where('data', 'like', '%stok?menipis%')->get()->pluck('data.judul')->sort()->values()->all();
        foreach ([['3XL' => 1], ['3XL' => 1], ['S' => 20]] as $i => $pesan) {
            $order = Pemesanan::create([
                'kode_resi' => "RG-2026-610{$i}", 'user_id' => User::factory()->create(['role' => 'pelanggan'])->id,
                'kategori_pakaian' => 'Kemeja PDH', 'jenis_bahan' => $item->nama, 'warna_kain' => 'Navy', 'metode_pengiriman' => 'ambil',
                'rincian_ukuran' => $pesan, 'total_pcs' => array_sum($pesan), 'file_desain' => 'mockups/uji.png', 'status_pemesanan' => Pemesanan::PENDING,
            ]);
            $this->patchJson("/api/admin/pesanan/{$order->id}/status", ['status_pemesanan' => 'Pesanan Diterima'])->assertOk();
        }

        $this->assertSame(["Stok {$item->nama} ukuran 3XL menipis", "Stok {$item->nama} ukuran S habis"], $judul());
        $this->getJson('/api/admin/dashboard')->assertJsonCount(1, 'data.stok_menipis')
            ->assertJsonPath('data.stok_menipis.0.ukuran_kurang', ['S', '3XL'])->assertJsonPath('data.stok_menipis.0.tersedia', 422);
    }

    public function test_every_stock_change_is_recorded_with_its_cause(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'name' => 'Wisnu']);
        $customer = User::factory()->create(['role' => 'pelanggan']);
        $item = StokBahan::orderBy('id')->first();
        $url = "/api/admin/stok-bahan/{$item->id}";
        $sizes = ['S' => 10, 'M' => 20, 'L' => 0, 'XL' => 0, 'XXL' => 0, '3XL' => 0];

        $this->actingAs($customer, 'sanctum')->getJson("{$url}/riwayat")->assertForbidden();
        $this->actingAs($admin, 'sanctum');
        $this->getJson("{$url}/riwayat")->assertOk()->assertJsonCount(0, 'data');
        $this->patchJson($url, ['ukuran' => $sizes, 'versi' => 0, 'catatan' => 'Belanja Januari'])->assertOk();
        $this->patchJson($url, ['ukuran' => $sizes, 'versi' => 0, 'catatan' => 'Bentrok'])->assertConflict();
        $this->patchJson($url, ['ukuran' => $sizes, 'batas_menipis' => 5, 'versi' => 1])->assertOk();
        $this->patchJson($url, ['ukuran' => [...$sizes, 'S' => 12, 'M' => 18], 'versi' => 2])->assertOk();
        $this->patchJson($url, ['ukuran' => [...$sizes, 'S' => 12, 'M' => 18], 'versi' => 3, 'catatan' => 'Sudah dihitung ulang'])->assertOk();

        $order = Pemesanan::create([
            'kode_resi' => 'RG-2027-7001', 'user_id' => $customer->id, 'kategori_pakaian' => 'Kemeja PDH', 'jenis_bahan' => $item->nama,
            'warna_kain' => 'Navy', 'metode_pengiriman' => 'ambil', 'rincian_ukuran' => ['S' => 2, 'M' => 5], 'total_pcs' => 7,
            'file_desain' => 'mockups/uji.png', 'status_pemesanan' => Pemesanan::PENDING,
        ]);
        $status = "/api/admin/pesanan/{$order->id}/status";
        $this->patchJson($status, ['status_pemesanan' => 'Pesanan Diterima'])->assertOk();
        $this->patchJson($status, ['status_pemesanan' => 'Dibatalkan', 'alasan_batal' => 'Ganti bahan'])->assertOk();
        $this->deleteJson("/api/admin/pesanan/{$order->id}")->assertOk();

        $riwayat = $this->getJson("{$url}/riwayat")->assertOk()->assertJsonPath('meta.masuk', 37)->assertJsonPath('meta.keluar', 7)->json('data');
        $this->assertSame([['batal', 7, 30], ['terima', -7, 23], ['ubah', 0, 30], ['ubah', 0, 30], ['ubah', 30, 30]],
            array_map(fn ($r) => [$r['jenis'], $r['perubahan'], $r['sisa']], $riwayat));
        $this->assertSame(['S' => -2, 'M' => -5], $riwayat[1]['ukuran']);
        $this->assertSame(['S' => 2, 'M' => -2], $riwayat[3]['ukuran']);
        $this->assertSame([null, 'Sudah dihitung ulang'], [$riwayat[2]['ukuran'], $riwayat[2]['catatan']]);
        $this->assertSame(['RG-2027-7001', 'Wisnu', 'Belanja Januari'], [$riwayat[1]['kode_resi'], $riwayat[4]['oleh'], $riwayat[4]['catatan']]);
    }

    public function test_open_admin_pages_are_told_when_stock_or_orders_change(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $item = StokBahan::orderBy('id')->first();
        $this->actingAs($admin, 'sanctum');
        Event::fake([KabarPribadi::class]);

        $this->patchJson("/api/admin/stok-bahan/{$item->id}", ['tersedia' => 100, 'versi' => 0])->assertOk();
        Event::assertDispatchedTimes(KabarPribadi::class, 1);
        $this->patchJson("/api/admin/stok-bahan/{$item->id}", ['tersedia' => 90, 'versi' => 0])->assertConflict();
        Event::assertDispatchedTimes(KabarPribadi::class, 1);
        Event::assertDispatched(KabarPribadi::class, fn ($e) => $e->jenis === 'data' && $e->penerima === [$admin->id]);
    }
}
