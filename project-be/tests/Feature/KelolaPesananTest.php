<?php

namespace Tests\Feature;

use App\Models\Pemesanan;
use App\Models\User;
use App\Notifications\Lonceng;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class KelolaPesananTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $rina;
    private Pemesanan $pesanan;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        Storage::fake('public');
        Notification::fake();
        $this->withoutDefer();
        $this->admin = User::factory()->create(['role' => 'admin']);
        $this->rina = User::factory()->create(['role' => 'pelanggan']);
        Storage::disk('local')->put('mockups/lama.pdf', 'desain lama');
        $this->pesanan = $this->rina->pemesanan()->create([
            'kode_resi' => 'RG-2026-0001', 'kategori_pakaian' => 'Kaos', 'jenis_bahan' => 'Combed', 'warna_kain' => 'Hitam',
            'rincian_ukuran' => ['M' => 24], 'total_pcs' => 24, 'file_desain' => 'mockups/lama.pdf',
            'metode_pengiriman' => 'kirim', 'nama_penerima' => 'Rina', 'telepon_penerima' => '081234567890',
            'alamat_pengiriman' => 'Jalan Lama Nomor 1, Cimahi', 'status_pemesanan' => Pemesanan::PENDING,
        ]);
    }

    private function isian(array $ganti = []): array
    {
        return [
            'kategori_pakaian' => 'Kaos', 'jenis_bahan' => 'Combed', 'warna_kain' => 'Navy',
            'rincian_ukuran' => ['L' => 30], 'metode_pengiriman' => 'ambil', ...$ganti,
        ];
    }

    private function alamat(string $akhir = ''): string
    {
        return "/api/pemesanan/{$this->pesanan->id}{$akhir}";
    }

    public function test_batal_wajib_beralasan_dan_admin_diberi_tahu(): void
    {
        $this->actingAs($this->rina, 'sanctum');
        $this->postJson($this->alamat('/batal'))->assertStatus(422)->assertJsonValidationErrors('alasan');
        $this->postJson($this->alamat('/batal'), ['alasan' => 'Acara diundur'])->assertOk()
            ->assertJsonPath('data.status_pemesanan', 'Dibatalkan')
            ->assertJsonPath('data.dibatalkan_oleh', 'pelanggan')
            ->assertJsonPath('data.bisa_ubah', false);
        $this->postJson($this->alamat('/batal'), ['alasan' => 'Acara diundur'])->assertStatus(422);

        Notification::assertSentTo($this->admin, Lonceng::class, fn ($n) => str_contains($n->isi, 'Acara diundur'));
        $this->getJson('/api/tracking/RG-2026-0001')->assertOk()->assertJsonPath('data.alasan_batal', 'Dibatalkan oleh pemesan.');

        $this->actingAs($this->admin, 'sanctum')
            ->patchJson("/api/admin/pesanan/{$this->pesanan->id}/status", ['status_pemesanan' => 'Pesanan Diterima'])
            ->assertStatus(422);
    }

    public function test_tidak_bisa_batal_atau_ubah_setelah_diproses_atau_dibayar(): void
    {
        $this->actingAs($this->rina, 'sanctum');
        foreach ([['status_pemesanan' => 'Pesanan Diterima'], ['status_pemesanan' => Pemesanan::PENDING, 'dp_tanggal' => '2026-12-01']] as $keadaan) {
            $this->pesanan->update($keadaan);
            $this->postJson($this->alamat('/batal'), ['alasan' => 'Acara diundur'])->assertStatus(422);
            $this->postJson($this->alamat(), $this->isian())->assertStatus(422);
        }
        $this->pesanan->update(['dp_tanggal' => null, 'harga_final' => 1000000]);
        $this->postJson($this->alamat(), $this->isian())->assertStatus(422);
        $this->assertSame(24, $this->pesanan->fresh()->total_pcs);
    }

    public function test_ubah_menyimpan_rincian_baru_dan_membersihkan_alamat(): void
    {
        $this->actingAs($this->rina, 'sanctum');
        $this->postJson($this->alamat(), $this->isian())->assertOk()->assertJsonPath('data.total_pcs', 30);
        $baru = $this->pesanan->fresh();
        $this->assertNull($baru->alamat_pengiriman);
        $this->assertSame('mockups/lama.pdf', $baru->file_desain);
        $this->assertSame('RG-2026-0001', $baru->kode_resi);

        $this->postJson($this->alamat(), $this->isian(['file_desain' => UploadedFile::fake()->create('b.pdf', 10, 'application/pdf')]))->assertOk();
        Storage::disk('local')->assertMissing('mockups/lama.pdf');
        Storage::disk('local')->assertExists($this->pesanan->fresh()->file_desain);
    }

    public function test_admin_tidak_bisa_menerima_versi_lama_yang_sudah_diubah(): void
    {
        $versi = $this->pesanan->updated_at->toIso8601String();
        $this->travel(5)->minutes();
        $this->actingAs($this->rina, 'sanctum')->postJson($this->alamat(), $this->isian())->assertOk();

        $terima = fn ($v) => $this->actingAs($this->admin, 'sanctum')->patchJson("/api/admin/pesanan/{$this->pesanan->id}/status", ['status_pemesanan' => 'Pesanan Diterima', 'versi' => $v]);
        $terima($versi)->assertStatus(409);
        $terima($this->pesanan->fresh()->updated_at->toIso8601String())->assertOk();
    }

    public function test_pesan_ulang_menyalin_desain_milik_sendiri_saja(): void
    {
        $this->actingAs($this->rina, 'sanctum');
        $id = $this->postJson('/api/pemesanan', $this->isian(['desain_dari' => $this->pesanan->id]))->assertCreated()->json('data.id');
        $desain = Pemesanan::find($id)->file_desain;
        $this->assertNotSame('mockups/lama.pdf', $desain);
        $this->assertSame('desain lama', Storage::disk('local')->get($desain));

        $this->actingAs(User::factory()->create(['role' => 'pelanggan']), 'sanctum');
        $this->postJson('/api/pemesanan', $this->isian(['desain_dari' => $this->pesanan->id]))->assertStatus(422)->assertJsonValidationErrors('file_desain');
        $this->postJson('/api/pemesanan', $this->isian())->assertStatus(422)->assertJsonValidationErrors('file_desain');
        $this->postJson($this->alamat(), $this->isian())->assertNotFound();
        $this->postJson($this->alamat('/batal'), ['alasan' => 'Acara diundur'])->assertNotFound();
    }
}
