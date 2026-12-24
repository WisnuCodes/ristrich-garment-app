<?php

namespace Tests\Feature;

use App\Models\Pemesanan;
use App\Models\User;
use App\Notifications\KabarPesanan;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class KabarPesananTest extends TestCase
{
    use RefreshDatabase;

    private User $pelanggan;

    private Pemesanan $pesanan;

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo('2026-12-24 05:00:00');
        $this->pelanggan = User::factory()->create(['role' => 'pelanggan', 'name' => 'Rina <b>']);
        $this->pesanan = Pemesanan::create([
            'kode_resi' => 'RG-2026-0001', 'user_id' => $this->pelanggan->id, 'kategori_pakaian' => 'Kemeja uji',
            'jenis_bahan' => 'Kain uji', 'warna_kain' => 'Navy', 'file_desain' => 'mockups/uji.pdf', 'rincian_ukuran' => ['S' => 24], 'total_pcs' => 24,
            'status_pemesanan' => Pemesanan::PENDING, 'metode_pengiriman' => 'kirim', 'alamat_pengiriman' => 'Jl. Contoh 5',
        ]);
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum');
    }

    private function ubahStatus(string $status, array $data = [])
    {
        return $this->patchJson("/api/admin/pesanan/{$this->pesanan->id}/status", ['status_pemesanan' => $status] + $data)->assertOk();
    }

    private function terkirim(): array
    {
        return Notification::sent($this->pelanggan, KabarPesanan::class)->pluck('kabar')->all();
    }

    public function test_customer_is_told_only_about_milestones(): void
    {
        Notification::fake();
        $this->ubahStatus('Pesanan Diterima');
        $this->ubahStatus('Pesanan Diterima');
        $this->ubahStatus('Antrean Produksi');
        $this->ubahStatus('Pesanan Diterima');
        $this->ubahStatus('Selesai');
        $this->assertSame(['disetujui', 'selesai'], $this->terkirim());

        $url = "/api/admin/pesanan/{$this->pesanan->id}/pengiriman";
        $kirim = ['ekspedisi' => 'JNE', 'nomor_resi_ekspedisi' => 'SALAH1', 'dikirim_tanggal' => '2026-12-24', 'diterima_tanggal' => null];
        $this->patchJson($url, ['dikirim_tanggal' => '2026-12-30'] + $kirim)->assertUnprocessable();
        $this->patchJson($url, $kirim)->assertOk();
        $this->patchJson($url, $kirim)->assertOk();
        $this->patchJson($url, ['nomor_resi_ekspedisi' => 'BENAR1'] + $kirim)->assertOk();
        $this->patchJson($url, ['nomor_resi_ekspedisi' => 'BENAR1', 'diterima_tanggal' => '2026-12-24'] + $kirim)->assertOk();
        $this->assertSame(['disetujui', 'selesai', 'dikirim', 'dikirim'], $this->terkirim());

        $this->ubahStatus('Dibatalkan', ['alasan_batal' => 'Kain kosong']);
        $this->assertSame('dibatalkan', last($this->terkirim()));
    }

    public function test_every_email_renders_with_escaped_content(): void
    {
        $this->pesanan->fill([
            'harga_final' => 1500000, 'ekspedisi' => 'JNE', 'nomor_resi_ekspedisi' => 'JNE999', 'alasan_batal' => 'Kain kosong',
            'dikirim_tanggal' => '2026-12-24', 'target_selesai' => '2027-01-05',
        ]);
        $harap = [
            'disetujui' => 'Selasa, 5 Januari 2027', 'dibatalkan' => 'Kain kosong',
            'selesai' => 'Rp 1.500.000', 'dikirim' => 'JNE999',
        ];
        foreach ($harap as $kabar => $isi) {
            $html = (new KabarPesanan($this->pesanan, $kabar))->toMail($this->pelanggan)->render();
            $this->assertStringContainsString($isi, $html);
            $this->assertStringContainsString('/lacak?resi=RG-2026-0001', $html);
            $this->assertStringNotContainsString('<b>', $html);
        }
    }

    public function test_status_is_saved_even_when_the_mail_server_is_down(): void
    {
        Mail::shouldReceive('mailer')->andThrow(new \RuntimeException('SMTP mati'));
        $this->ubahStatus('Pesanan Diterima');
        $this->assertSame('Pesanan Diterima', $this->pesanan->fresh()->status_pemesanan);
    }
}
