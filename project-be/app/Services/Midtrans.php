<?php

namespace App\Services;

use App\Models\Pembayaran;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

class Midtrans
{
    public static function aktif(): bool
    {
        return (bool) config('services.midtrans.server_key');
    }

    /**
     * Minta halaman bayar Snap dan kembalikan alamatnya.
     */
    public static function halamanBayar(Pembayaran $bayar): string
    {
        $pesanan = $bayar->pemesanan;
        $notifikasi = url('/api/midtrans/notifikasi');
        $jam = Pembayaran::BERLAKU_JAM;

        return self::http()
            // Alamat webhook dikirim per transaksi, jadi pengaturan dashboard (bisa dipakai situs lain) tidak diubah.
            // Midtrans tidak bisa menjangkau localhost; di sana status diambil saat pelanggan kembali ke situs.
            ->when(Str::startsWith($notifikasi, 'https://'), fn (PendingRequest $h) => $h->withHeader('X-Override-Notification', $notifikasi))
            ->post(self::alamat('app') . '/snap/v1/transactions', [
                'transaction_details' => ['order_id' => $bayar->order_id, 'gross_amount' => $bayar->nominal],
                'item_details' => [[
                    'id'       => $bayar->jenis,
                    'price'    => $bayar->nominal,
                    'quantity' => 1,
                    'name'     => ($bayar->jenis === 'dp' ? 'DP' : 'Pelunasan') . " {$pesanan->kode_resi}",
                ]],
                'customer_details' => [
                    'first_name' => $pesanan->user->name,
                    'email'      => $pesanan->user->email,
                    'phone'      => $pesanan->user->phone_number,
                ],
                'callbacks' => ['finish' => config('workshop.url_situs') . "/riwayat?buka={$pesanan->id}"],
                'expiry' => [
                    'start_time' => now('Asia/Jakarta')->format('Y-m-d H:i:s O'),
                    'unit'       => 'hours',
                    'duration'   => $jam,
                ],
                'page_expiry' => ['unit' => 'hours', 'duration' => $jam],
            ])->throw()->json('redirect_url') ?? throw new \RuntimeException('Midtrans tidak mengirim alamat halaman bayar.');
    }

    /**
     * Status asli transaksi. Null selama pelanggan belum memilih cara bayar.
     */
    public static function status(string $orderId): ?array
    {
        $jawaban = self::http()->get(self::alamat('api') . "/v2/{$orderId}/status");
        if ($jawaban->status() === 404 || $jawaban->json('status_code') === '404') {
            return null;
        }
        if (!$jawaban->throw()->json('transaction_status')) {
            throw new \RuntimeException('Jawaban status Midtrans tidak dikenali.');
        }

        return $jawaban->json();
    }

    /**
     * Transaksi yang belum punya cara bayar tidak bisa dibatalkan, jadi jawaban gagal diabaikan.
     */
    public static function batalkan(string $orderId): void
    {
        self::http()->post(self::alamat('api') . "/v2/{$orderId}/cancel");
    }

    private static function http(): PendingRequest
    {
        return Http::withBasicAuth(config('services.midtrans.server_key'), '')->acceptJson()->asJson()->connectTimeout(5)->timeout(12);
    }

    private static function alamat(string $layanan): string
    {
        return "https://{$layanan}." . (config('services.midtrans.produksi') ? '' : 'sandbox.') . 'midtrans.com';
    }
}
