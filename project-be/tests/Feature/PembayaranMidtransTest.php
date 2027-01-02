<?php

namespace Tests\Feature;

use App\Models\Layanan;
use App\Models\Pembayaran;
use App\Models\Pemesanan;
use App\Models\User;
use App\Services\HargaPesanan;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class PembayaranMidtransTest extends TestCase
{
    use RefreshDatabase;

    private User $pelanggan;

    private Pemesanan $pesanan;

    /** @var array<string, mixed>|null Jawaban status dari Midtrans palsu. Null berarti belum pilih cara bayar. */
    private ?array $asli = null;

    private bool $mati = false;

    /** Seperti DANA: API status biasa bilang transaksinya tidak ada. */
    private bool $hanyaToken = false;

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
                $this->hanyaToken && str_contains($request->url(), '/v2/') => Http::response(['status_code' => '404']),
                str_ends_with($request->url(), '/status') => $this->asli ? Http::response($this->asli) : Http::response(['status_code' => '404'], 404),
                default => Http::response(['status_code' => '200']),
            };
        });
    }

    private function bayar(string $jenis = 'dp')
    {
        return $this->actingAs($this->pelanggan, 'sanctum')->postJson("/api/pemesanan/{$this->pesanan->id}/bayar", ['jenis' => $jenis]);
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
        $this->bayar()->assertOk()->assertJsonPath('data.pesanan.bayar_online', ['pilihan' => ['dp' => 501, 'lunas' => 1001], 'uji' => true])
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
        $this->bayar('lunas')->assertOk()->assertJsonPath('data.pesanan.bayar_online.pilihan', ['lunas' => 500]);
        $this->midtransBilang('capture', ['fraud_status' => 'accept', 'payment_type' => 'credit_card']);
        $this->postJson("/api/pemesanan/{$this->pesanan->id}/bayar/cek")->assertOk()
            ->assertJsonPath('data.pesanan.tagihan.status', 'Lunas')->assertJsonPath('data.pesanan.tagihan.sisa', 0);
    }

    public function test_a_payment_known_only_by_its_page_token_is_recorded(): void
    {
        $this->hanyaToken = true;
        $this->bayar('lunas');
        $bayar = $this->midtransBilang('settlement', ['payment_type' => 'dana']);
        $this->postJson("/api/pemesanan/{$this->pesanan->id}/bayar/cek")->assertOk()
            ->assertJsonPath('data.pesanan.tagihan.status', 'Lunas')->assertJsonPath('data.pesanan.pembayaran.0.metode', 'DANA');
        Http::assertSent(fn ($r) => str_ends_with($r->url(), "/snap/v1/transactions/{$bayar->order_id}/status"));
    }

    public function test_closing_a_payment_also_closes_its_page(): void
    {
        $this->bayar();
        $bayar = Pembayaran::first();
        $bayar->tutup();
        $this->assertSame('gagal', $bayar->status);
        Http::assertSent(fn ($r) => str_ends_with($r->url(), "/snap/v1/transactions/{$bayar->order_id}/cancel"));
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
            ->postJson("/api/pemesanan/{$this->pesanan->id}/bayar", ['jenis' => 'dp'])->assertNotFound();
        $this->bayar('gratis')->assertJsonValidationErrors('jenis');

        foreach ([['status_pemesanan' => 'Dibatalkan'], ['status_pemesanan' => Pemesanan::PENDING, 'harga_final' => null]] as $keadaan) {
            $this->pesanan->update($keadaan);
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

    /** @return array<string, mixed> */
    private function formulir(array $data = []): array
    {
        Storage::fake('local');
        Layanan::create([
            'nama_layanan' => 'Kemeja harga', 'deskripsi' => 'x', 'bahan_rekomendasi' => 'x', 'gambar' => 'x', 'harga_dasar' => 95000, 'minimal_order' => 1, 'estimasi_hari' => 14,
            'bahan' => [['nama' => 'Drill', 'selisih' => 0], ['nama' => 'Nagata', 'selisih' => 10000]], 'tambahan' => ['lengan_panjang'],
        ]);

        return $data + [
            'kategori_pakaian' => 'Kemeja harga', 'jenis_bahan' => 'Nagata', 'warna_kain' => 'Navy', 'rincian_ukuran' => ['M' => 50],
            'metode_pengiriman' => 'ambil', 'file_desain' => UploadedFile::fake()->create('d.pdf', 10, 'application/pdf'),
            'estimasi_harga_satuan' => 1,
            'detail_produksi' => ['bordir' => ['Dada kiri'], 'jumlah_emblem' => 2, 'sablon' => ['jenis' => 'Full color (DTF)', 'posisi' => ['Depan', 'Belakang']], 'tambahan' => ['Lengan panjang']],
        ];
    }

    public function test_a_new_order_can_be_paid_in_full_before_admin_confirms_it(): void
    {
        // 105.000 x 0,96 + 6.000 + 15.000 + 30.000 + 10.000, tanpa memedulikan angka kiriman browser.
        $total = 161800 * 50;
        $id = $this->actingAs($this->pelanggan, 'sanctum')->postJson('/api/pemesanan', $this->formulir())->assertCreated()
            ->assertJsonPath('data.tagihan.harga_final', $total)->assertJsonPath('data.bisa_ubah', true)
            ->assertJsonPath('data.bayar_online.pilihan', ['dp' => $total / 2, 'lunas' => $total])->json('data.id');

        $this->pesanan = Pemesanan::find($id);
        $this->bayar('dp')->assertOk();
        $this->bayar('lunas')->assertOk()->assertJsonPath('data.pesanan.status_pemesanan', Pemesanan::PENDING);
        $this->assertSame(['gagal', 'menunggu'], Pembayaran::oldest('id')->pluck('status')->all());
        $bayar = $this->midtransBilang('settlement');
        $this->webhook($bayar->order_id)->assertOk();

        $this->getJson("/api/pemesanan/{$id}")->assertJsonPath('data.tagihan.status', 'Lunas')->assertJsonPath('data.bayar_online', null)
            ->assertJsonPath('data.bisa_batal', false)->assertJsonPath('data.dokumen.kuitansi-lunas', fn ($n) => str_ends_with($n, '-LUNAS'));
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum')
            ->patchJson("/api/admin/pesanan/{$id}/pembayaran", ['harga_final' => $total + 1, 'dp_tanggal' => null, 'lunas_tanggal' => '2027-01-04'])->assertUnprocessable();
    }

    public function test_choices_outside_the_price_list_wait_for_admin(): void
    {
        $isi = $this->formulir();
        $this->actingAs($this->pelanggan, 'sanctum');
        $this->postJson('/api/pemesanan', ['jenis_bahan' => 'Kain bawa sendiri'] + $isi)->assertCreated()
            ->assertJsonPath('data.tagihan', null)->assertJsonPath('data.bayar_online', null);
        $this->postJson('/api/pemesanan', ['detail_produksi' => ['tambahan' => ['Scotchlite reflektor']]] + $isi)->assertCreated()
            ->assertJsonPath('data.tagihan', null);
        $this->postJson('/api/pemesanan', ['detail_produksi' => ['bordir' => ['Bordir gratis']]] + $isi)->assertCreated()
            ->assertJsonPath('data.tagihan', null);
    }

    public function test_changing_an_unpaid_order_recalculates_the_price(): void
    {
        $isi = $this->formulir();
        $this->actingAs($this->pelanggan, 'sanctum');
        $id = $this->postJson('/api/pemesanan', $isi)->json('data.id');
        $this->postJson("/api/pemesanan/{$id}", ['rincian_ukuran' => ['M' => 10], 'detail_produksi' => null] + $isi)->assertOk()
            ->assertJsonPath('data.tagihan.harga_final', 1050000);
        Pemesanan::find($id)->update(['harga_final' => 1000000]);
        $this->getJson("/api/pemesanan/{$id}")->assertJsonPath('data.bisa_ubah', false);
    }

    public function test_prices_match_the_ones_shown_on_the_site(): void
    {
        $berkas = base_path('../project-fe/src/constants/orderOptions.js');
        if (!is_file($berkas)) {
            $this->markTestSkipped('Frontend tidak ada di sini.');
        }
        $js = file_get_contents($berkas);
        $tarif = function (string $nama) use ($js) {
            preg_match("/{$nama} = \\[(.*?)\\n\\];/s", $js, $blok);
            preg_match_all("/label: '([^']+)', harga: (\\d+)/", $blok[1], $m);

            return array_filter(array_combine($m[1], array_map('intval', $m[2])));
        };
        $this->assertSame(HargaPesanan::BORDIR, $tarif('BORDIR_POSISI'));
        $this->assertSame(HargaPesanan::SABLON, $tarif('SABLON_JENIS'));
        $this->assertSame(HargaPesanan::TAMBAHAN, $tarif('TAMBAHAN'));
        $this->assertStringContainsString('HARGA_EMBLEM = ' . HargaPesanan::EMBLEM . ';', $js);
        preg_match_all('/minPcs: (\d+), faktor: ([\d.]+)/', $js, $m);
        $this->assertSame(HargaPesanan::POTONGAN, array_combine(array_map('intval', $m[1]), array_map('floatval', $m[2])));
    }

    public function test_an_outage_leaves_nothing_behind(): void
    {
        $this->mati = true;
        $this->bayar()->assertStatus(502);
        $this->assertSame(0, Pembayaran::count());
    }
}
