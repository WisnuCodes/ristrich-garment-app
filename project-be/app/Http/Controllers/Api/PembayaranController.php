<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PesananResource;
use App\Models\Pembayaran;
use App\Models\Pemesanan;
use App\Models\StokBahan;
use App\Services\Midtrans;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Str;

class PembayaranController extends Controller
{
    use ApiResponseTrait;

    /**
     * Buka halaman bayar untuk DP atau pelunasan, sesuai pilihan pelanggan. Nominalnya dihitung di sini, bukan dari browser.
     */
    public function store(Request $request, int $id): JsonResponse
    {
        $jenis = $request->validate(['jenis' => ['required', 'in:dp,lunas']])['jenis'];
        $pesanan = $request->user()->pemesanan()->findOrFail($id);

        return $this->denganMidtrans(fn () => Cache::lock("bayar-{$id}", 90)->block(10, function () use ($pesanan, $jenis) {
            // Uang yang sudah masuk dicatat dulu, supaya pelanggan tidak membayar dua kali.
            $pesanan->pembayaranMenunggu()->each->sinkron();
            $pesanan->refresh();

            $nominal = $pesanan->tagihanOnline()[$jenis] ?? null;
            if (!$nominal) {
                return $this->jawab($pesanan, null, 'Tidak ada tagihan yang perlu dibayar sekarang.');
            }

            // Stok baru dipotong saat admin menerima pesanan, jadi bisa saja habis sejak pesanan dikirim.
            if ($pesanan->status_pemesanan === Pemesanan::PENDING) {
                StokBahan::check($pesanan->jenis_bahan, $pesanan->rincian_ukuran);
            }

            $pesanan->tutupPembayaranLama($jenis);
            $pesanan->refresh();
            if (($pesanan->tagihanOnline()[$jenis] ?? null) !== $nominal) {
                return $this->jawab($pesanan, null, 'Tagihan pesanan ini baru saja berubah. Periksa lagi sebelum membayar.');
            }

            $bayar = $pesanan->pembayaranMenunggu()->first();
            if (!$bayar) {
                $bayar = $pesanan->pembayaran()->make([
                    'jenis'          => $jenis,
                    'nominal'        => $nominal,
                    'order_id'       => "{$pesanan->kode_resi}-" . strtoupper($jenis) . '-' . Str::lower(Str::random(8)),
                    'kedaluwarsa_at' => now()->addHours(Pembayaran::BERLAKU_JAM),
                ]);
                $bayar->tautan = Midtrans::halamanBayar($bayar);
                $bayar->save();
            }

            return $this->jawab($pesanan, $bayar->tautan, 'Halaman pembayaran siap.');
        }));
    }

    /**
     * Ambil status terbaru, dipakai saat pelanggan kembali dari halaman bayar.
     */
    public function cek(Request $request, int $id): JsonResponse
    {
        $pesanan = $request->user()->pemesanan()->findOrFail($id);

        return $this->denganMidtrans(function () use ($pesanan) {
            $pesanan->pembayaranMenunggu()->each->sinkron();

            return $this->jawab($pesanan->refresh(), null, 'Status pembayaran diperbarui.');
        });
    }

    /**
     * Kabar dari Midtrans. Isinya tidak dipercaya: hanya nomor transaksinya yang dipakai untuk
     * menanyakan status asli. Kalau gagal, jawaban galat membuat Midtrans mengirim ulang.
     */
    public function notifikasi(Request $request): JsonResponse
    {
        $nomor = $request->input('order_id');
        if (Midtrans::aktif() && is_string($nomor)) {
            Pembayaran::where('order_id', $nomor)->first()?->sinkron();
        }

        return $this->successResponse(null, 'Diterima.');
    }

    private function jawab(Pemesanan $pesanan, ?string $tautan, string $pesan): JsonResponse
    {
        return $this->successResponse(['tautan' => $tautan, 'pesanan' => new PesananResource($pesanan->load('pembayaran'))], $pesan);
    }

    private function denganMidtrans(\Closure $kerja): JsonResponse
    {
        if (!Midtrans::aktif()) {
            return $this->errorResponse('Pembayaran online belum aktif. Hubungi admin lewat chat.', 503);
        }

        try {
            return $kerja();
        } catch (\Illuminate\Http\Client\HttpClientException|\Illuminate\Contracts\Cache\LockTimeoutException|\RuntimeException $e) {
            report($e);

            return $this->errorResponse('Layanan pembayaran belum bisa dihubungi. Coba lagi sebentar.', 502);
        }
    }
}
