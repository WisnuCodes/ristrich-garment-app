<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\AturUlangSandi;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PelangganAdminTest extends TestCase
{
    use RefreshDatabase;

    private array $isian = ['name' => 'PT Baru', 'email' => 'baru@example.com', 'phone_number' => '081234567890'];

    protected function setUp(): void
    {
        parent::setUp();
        Notification::fake();
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum');
    }

    public function test_akun_tanpa_sandi_mendapat_undangan_dan_bisa_membuat_sandinya(): void
    {
        $this->postJson('/api/admin/pelanggan', $this->isian)->assertCreated();
        $pelanggan = User::firstWhere('email', 'baru@example.com');
        $this->assertFalse(Hash::check('password123', $pelanggan->password));

        Notification::assertSentTo($pelanggan, AturUlangSandi::class, function ($surat) use ($pelanggan) {
            $this->assertStringContainsString('Akun Anda sudah dibuat', $surat->toMail($pelanggan)->subject);
            $this->postJson('/api/auth/atur-sandi', [
                'token' => $surat->token, 'email' => $pelanggan->email,
                'password' => 'sandiSaya88', 'password_confirmation' => 'sandiSaya88',
            ])->assertOk();

            return true;
        });
        $this->postJson('/api/auth/login', ['email' => 'baru@example.com', 'password' => 'sandiSaya88'])->assertOk();
    }

    public function test_akun_dengan_sandi_dari_admin_langsung_bisa_masuk(): void
    {
        $this->postJson('/api/admin/pelanggan', [...$this->isian, 'password' => 'rahasia88'])->assertCreated();

        Notification::assertNothingSent();
        $this->postJson('/api/auth/login', ['email' => 'baru@example.com', 'password' => 'rahasia88'])->assertOk();
    }

    public function test_daftar_berhalaman_dan_riwayat_berisi_pesanan(): void
    {
        $pelanggan = User::factory()->count(21)->create(['role' => 'pelanggan'])->first();
        $pelanggan->pemesanan()->create([
            'kode_resi' => 'RG-2026-0001', 'kategori_pakaian' => 'Kaos', 'jenis_bahan' => 'Combed', 'warna_kain' => 'Hitam',
            'rincian_ukuran' => ['M' => 24], 'total_pcs' => 24, 'file_desain' => 'desain/a.jpg',
        ]);

        $this->getJson('/api/admin/pelanggan?page=2')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('meta.last_page', 2);
        $this->getJson("/api/admin/pelanggan/{$pelanggan->id}")->assertOk()
            ->assertJsonPath('data.riwayat_pemesanan.0.kode_resi', 'RG-2026-0001');
    }
}
