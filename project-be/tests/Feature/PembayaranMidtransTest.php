<?php

namespace Tests\Feature;

use App\Models\Pembayaran;
use App\Models\Pemesanan;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class PembayaranMidtransTest extends TestCase
{
    use RefreshDatabase;

    private User $pelanggan;

    private Pemesanan $pesanan;

    /** @var array<string, mixed>|null Jawaban status dari Midtrans palsu. Null berarti belum pilih cara bayar. */
    private ?array $asli = null;

    private bool $mati = false;

    protected function setUp(): void
    {
        parent::setUp();
        $this->travelTo('2027-01-03 20:00:00'); // Di Jakarta sudah 4 Januari.
        config(['services.midtrans.server_key' => 'kunci-uji']);
        $this->pelanggan = User::factory()->create(['role' => 'pelanggan']);
        $this->pesanan = Pemesanan::create([
            'kode_resi' => 'RG-2027-0001', 'user_id' => $this->pelanggan->id, 'kategori_pakaian' => 'Kemeja uji',
            'jenis_bahan' => 'Kain uji', 'warna_kain' => 'Navy', 'rincian_ukuran' => ['S' => 24], 'total_pcs' => 24,
            'file_desain' => 'mockups/x.pdf', 'status_pemesanan' => 'Pesanan Diterima', 'harga_final' => 1001,
        ]);
        Http::preventStrayRequests();
        Http::fake(function ($request) {
            if ($this->mati) {
                return Http::response([], 500);
            }

            return match (true) {
                str_ends_with($request->url(), '/snap/v1/transactions') => Http::response(['token' => 't', 'redirect_url' => 'https://app.sandbox.midtrans.com/snap/' . $request['transaction_details']['order_id']], 201),
                str_ends_with($request->url(), '/status') => $this->asli ? Http::response($this->asli) : Http::response(['status_code' => '404'], 404),
                default => Http::response(['status_code' => '200']),
            };
        });
    }

    private function bayar()
    {
        return $this->actingAs($this->pelanggan, 'sanctum')->postJson("/api/pemesanan/{$this->pesanan->id}/bayar");
    }

    private function midtransBilang(string $status, array $lain = []): Pembayaran
    {
        $bayar = Pembayaran::latest('id')->first();
        $this->asli = $lain + [
            'status_code' => '200', 'order_id' => $bayar->order_id, 'gross_amount' => "{$bayar->nominal}.00",
            'transaction_status' => $status, 'payment_type' => 'qris', 'settlement_time' => '2027-01-04 03:05:00',
        ];

        return $bayar;
    }

    private function webhook(string $nomor)
    {
        return $this->postJson('/api/midtrans/notifikasi', ['order_id' => $nomor, 'transaction_status' => 'settlement']);
    }

    public function test_dp_then_settlement_fills_the_order_and_receipts(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $this->bayar()->assertOk()->assertJsonPath('data.pesanan.bayar_online', ['jenis' => 'dp', 'nominal' => 501, 'uji' => true])
            ->assertJsonPath('data.pesanan.pembayaran.0.status', 'menunggu');
        Http::assertSent(fn ($r) => str_ends_with($r->url(), '/snap/v1/transactions')
            && $r['transaction_details']['gross_amount'] === 501
            && $r->hasHeader('Authorization', 'Basic ' . base64_encode('kunci-uji:')));

        $dp = $this->midtransBilang('settlement');
        $this->webhook($dp->order_id)->assertOk();
        $this->webhook($dp->order_id)->assertOk();
        $this->assertSame('2027-01-04', $this->pesanan->fresh()->dp_tanggal->toDateString());
        $this->assertSame(501, $this->pesanan->fresh()->dp_nominal);
        $this->assertSame(1, $this->pelanggan->notifications()->count());
        $this->assertSame(1, $admin->notifications()->count());

        $this->bayar()->assertOk()->assertJsonPath('data.tautan', null)->assertJsonPath('data.pesanan.tagihan.status', 'DP diterima')
            ->assertJsonPath('data.pesanan.dokumen.kuitansi-dp', 'KW-2027-0001-DP');

        $this->pesanan->refresh()->update(['status_pemesanan' => 'Selesai']);
        $this->asli = null;
        $this->bayar()->assertOk()->assertJsonPath('data.pesanan.bayar_online.nominal', 500);
        $this->midtransBilang('capture', ['fraud_status' => 'accept', 'payment_type' => 'credit_card']);
        $this->postJson("/api/pemesanan/{$this->pesanan->id}/bayar/cek")->assertOk()
            ->assertJsonPath('data.pesanan.tagihan.status', 'Lunas')->assertJsonPath('data.pesanan.tagihan.sisa', 0);
    }

    public function test_the_webhook_body_is_never_trusted(): void
    {
        $this->bayar();
        $bayar = $this->midtransBilang('pending');
        $this->webhook($bayar->order_id)->assertOk();
        $this->assertNull($this->pesanan->fresh()->dp_tanggal);

        $this->midtransBilang('settlement', ['gross_amount' => '1.00']);
        $this->webhook($bayar->order_id)->assertServerError();
        $this->assertNull($this->pesanan->fresh()->dp_tanggal);

        $this->webhook('tidak-ada')->assertOk();
        $this->postJson('/api/midtrans/notifikasi', ['order_id' => ['x']])->assertOk();
    }

    public function test_only_the_owner_can_pay_and_only_when_something_is_due(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'pelanggan']), 'sanctum')
            ->postJson("/api/pemesanan/{$this->pesanan->id}/bayar")->assertNotFound();

        foreach ([Pemesanan::PENDING, 'Dibatalkan'] as $status) {
            $this->pesanan->update(['status_pemesanan' => $status]);
            $this->bayar()->assertOk()->assertJsonPath('data.tautan', null);
        }
        config(['services.midtrans.server_key' => null]);
        $this->pesanan->update(['status_pemesanan' => 'Pesanan Diterima']);
        $this->bayar()->assertStatus(503);
        $this->assertSame(0, Pembayaran::count());
    }

    public function test_the_payment_page_is_reused_until_the_price_changes(): void
    {
        $satu = $this->bayar()->json('data.tautan');
        $this->assertSame($satu, $this->bayar()->json('data.tautan'));

        $this->pesanan->update(['harga_final' => 3000]);
        $this->assertNotSame($satu, $this->bayar()->json('data.tautan'));
        $this->assertSame(['gagal', 'menunggu'], Pembayaran::oldest('id')->pluck('status')->all());
        $this->assertSame(1500, Pembayaran::latest('id')->first()->nominal);
    }

    public function test_money_that_does_not_match_is_flagged_and_not_recorded(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $this->bayar();
        $bayar = $this->midtransBilang('settlement');
        $this->pesanan->update(['status_pemesanan' => 'Dibatalkan']);
        $this->webhook($bayar->order_id)->assertOk();

        $this->assertNull($this->pesanan->fresh()->dp_tanggal);
        $this->assertStringContainsString('dibatalkan', $bayar->fresh()->catatan);
        $this->assertStringContainsString('perlu diperiksa', $admin->notifications()->first()->data['judul']);
        $this->actingAs($admin, 'sanctum')->deleteJson("/api/admin/pesanan/{$this->pesanan->id}")->assertUnprocessable();
    }

    public function test_a_late_answer_cannot_undo_a_payment_but_a_refund_is_noted(): void
    {
        $this->bayar();
        $bayar = $this->midtransBilang('settlement');
        $this->webhook($bayar->order_id);
        foreach (['pending' => 'berhasil', 'expire' => 'berhasil', 'refund' => 'dikembalikan'] as $status => $harap) {
            $this->midtransBilang($status);
            $this->webhook($bayar->order_id)->assertOk();
            $this->assertSame($harap, $bayar->fresh()->status);
        }
    }

    public function test_cash_recorded_by_admin_closes_the_open_payment_page(): void
    {
        $this->bayar();
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum')
            ->patchJson("/api/admin/pesanan/{$this->pesanan->id}/pembayaran", ['harga_final' => 1001, 'dp_tanggal' => '2027-01-04', 'lunas_tanggal' => null])->assertOk();
        $this->assertSame('gagal', Pembayaran::first()->status);
        Http::assertSent(fn ($r) => str_ends_with($r->url(), '/cancel'));
    }

    public function test_an_outage_leaves_nothing_behind(): void
    {
        $this->mati = true;
        $this->bayar()->assertStatus(502);
        $this->assertSame(0, Pembayaran::count());
    }
}
