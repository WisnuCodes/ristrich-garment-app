<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Pesanan\UpdatePembayaranRequest;
use App\Http\Requests\Pesanan\UpdatePengirimanRequest;
use App\Http\Requests\Pesanan\UpdateStatusPesananRequest;
use App\Http\Resources\PesananResource;
use App\Models\Pembayaran;
use App\Models\Pemesanan;
use App\Models\StokBahan;
use App\Notifications\KabarPesanan;
use Illuminate\Support\Facades\DB;
use App\Traits\ApiResponseTrait;
use App\Traits\DokumenPesananTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class PesananMasukController extends Controller
{
    use ApiResponseTrait, DokumenPesananTrait;

    /**
     * Tampilkan seluruh daftar pesanan masuk untuk workshop.
     */
    public function index(Request $request): JsonResponse
    {
        $tanggal = $request->validate([
            'dari'   => ['nullable', 'date_format:Y-m-d'],
            'sampai' => ['nullable', 'date_format:Y-m-d', 'after_or_equal:dari'],
        ], ['sampai.after_or_equal' => 'Tanggal akhir tidak boleh sebelum tanggal awal.', '*' => 'Tanggal tidak valid.']);

        $query = Pemesanan::with(['user', 'layanan', 'pembayaran'])->latest();

        // Admin memilih hari kalender Jakarta, sedangkan created_at tersimpan dalam zona waktu aplikasi.
        $batas = fn (string $hari) => Carbon::parse($hari, 'Asia/Jakarta')->startOfDay()->setTimezone(config('app.timezone'));
        if ($request->filled('dari')) {
            $query->where('created_at', '>=', $batas($tanggal['dari']));
        }
        if ($request->filled('sampai')) {
            $query->where('created_at', '<', $batas($tanggal['sampai'])->addDay());
        }

        // Pencarian berdasarkan resi, nama pelanggan, kategori, atau bahan
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('kode_resi', 'like', "%{$search}%")
                  ->orWhere('kategori_pakaian', 'like', "%{$search}%")
                  ->orWhere('jenis_bahan', 'like', "%{$search}%")
                  ->orWhere('warna_kain', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('name', 'like', "%{$search}%")
                         ->orWhere('email', 'like', "%{$search}%")
                         ->orWhere('phone_number', 'like', "%{$search}%");
                  });
            });
        }

        // Jumlah tiap status mengikuti pencarian dan tanggal, bukan status yang sedang dipilih.
        $perStatus = (clone $query)->setEagerLoads([])->reorder()
            ->selectRaw('status_pemesanan, count(*) as jumlah')->groupBy('status_pemesanan')->pluck('jumlah', 'status_pemesanan');

        // Filter status
        if ($request->filled('status') && $request->status !== 'Semua') {
            $query->where('status_pemesanan', $request->status);
        }

        $perPage = (int) $request->input('per_page', 20);
        $pesanan = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'message' => 'Daftar pesanan berhasil diambil.',
            'data'    => PesananResource::collection($pesanan->items()),
            'meta'    => [
                'current_page' => $pesanan->currentPage(),
                'last_page'    => $pesanan->lastPage(),
                'per_page'     => $pesanan->perPage(),
                'total'        => $pesanan->total(),
                'per_status'   => (object) $perStatus->all(),
            ]
        ]);
    }

    /**
     * Tampilkan detail satu pesanan masuk.
     */
    public function show(int $id): JsonResponse
    {
        $pesanan = Pemesanan::with(['user', 'pembayaran'])->find($id);

        if (!$pesanan) {
            return $this->errorResponse('Pesanan tidak ditemukan.', 404);
        }

        return $this->successResponse(
            new PesananResource($pesanan),
            'Detail pesanan berhasil diambil.'
        );
    }

    /**
     * Perbarui status alur produksi atau batalkan pesanan.
     */
    public function updateStatus(UpdateStatusPesananRequest $request, int $id): JsonResponse
    {
        $pesanan = Pemesanan::find($id);

        if (!$pesanan) {
            return $this->errorResponse('Pesanan tidak ditemukan.', 404);
        }

        if ($pesanan->dibatalkan_oleh === 'pelanggan') {
            return $this->errorResponse('Pesanan ini dibatalkan pelanggan, jadi statusnya tidak bisa diubah. Pelanggan bisa memesan ulang dari akunnya.', 422);
        }

        $newStatus = $request->status_pemesanan;
        if (in_array($pesanan->status_pemesanan, [Pemesanan::PENDING, 'Dibatalkan'], true)
            && !in_array($newStatus, ['Pesanan Diterima', 'Dibatalkan'], true)) {
            return $this->errorResponse('Konfirmasi pesanan sebelum memulai produksi.', 422);
        }

        $statusLama = $pesanan->status_pemesanan;
        $alasanBatal = $newStatus === 'Dibatalkan' ? $request->alasan_batal : null;

        $updated = DB::transaction(function () use ($request, $pesanan, $newStatus, $alasanBatal) {
            $order = Pemesanan::lockForUpdate()->find($pesanan->id);
            if (!$order || $order->status_pemesanan !== $pesanan->status_pemesanan) {
                return false;
            }
            // Pelanggan bisa mengubah rincian selama menunggu; admin tidak boleh menerima versi yang belum dilihatnya.
            if ($request->filled('versi') && $request->versi !== $order->updated_at?->toIso8601String()) {
                return false;
            }

            StokBahan::applyStatus($order, $newStatus);
            $order->aturJadwal($newStatus, $request->target_selesai, $request->alasan_target);
            $order->status_pemesanan = $newStatus;
            $order->alasan_batal = $alasanBatal;
            $order->dibatalkan_oleh = $alasanBatal ? 'admin' : null;
            return $order->save();
        });

        if (!$updated) {
            return $this->errorResponse('Pesanan ini baru saja berubah. Daftar sudah dimuat ulang, periksa lagi rinciannya.', 409);
        }

        $pesanan->refresh()->load('user');

        // Broadcast event real-time ke Laravel Reverb (WebSocket)
        broadcast(new \App\Events\OrderStatusUpdated($pesanan));

        $kabar = match (true) {
            $newStatus === $statusLama => null,
            $newStatus === 'Dibatalkan' => KabarPesanan::DIBATALKAN,
            $newStatus === 'Selesai' => KabarPesanan::SELESAI,
            in_array($statusLama, [Pemesanan::PENDING, 'Dibatalkan'], true) => KabarPesanan::DISETUJUI,
            default => null,
        };
        if ($kabar) {
            $pesanan->kabari($kabar);
        }
        if ($newStatus === 'Dibatalkan') {
            defer(fn () => rescue(fn () => $pesanan->tutupPembayaranLama()));
        }

        return $this->successResponse(
            new PesananResource($pesanan),
            "Status pesanan #{$pesanan->kode_resi} berhasil diperbarui menjadi '{$newStatus}'."
        );
    }

    /**
     * Catat harga final, DP, dan pelunasan.
     */
    public function updatePembayaran(UpdatePembayaranRequest $request, int $id): JsonResponse
    {
        $data = $request->validated();

        return DB::transaction(function () use ($data, $id) {
            $pesanan = $this->pesananAktif($id);
            if ($pesanan->lunas_tanggal && (int) $data['harga_final'] !== $pesanan->harga_final
                && $pesanan->pembayaran()->where('status', Pembayaran::BERHASIL)->where('jenis', 'lunas')->exists()) {
                return $this->errorResponse('Pesanan ini sudah dilunasi online, jadi harganya tidak bisa diubah. Selesaikan selisihnya dengan pelanggan lewat chat.', 422);
            }
            $dp = $data['dp_tanggal'] ? ($pesanan->dp_nominal ?? Pemesanan::dp((int) $data['harga_final'])) : null;
            if ($dp > $data['harga_final']) {
                return $this->errorResponse('Harga final lebih kecil dari DP yang sudah diterima.', 422);
            }

            $pesanan->fill([...$data, 'dp_nominal' => $dp])->saveOrFail();
            defer(fn () => rescue(fn () => $pesanan->tutupPembayaranLama()));

            return $this->successResponse(new PesananResource($pesanan), 'Pembayaran tersimpan.');
        });
    }

    /**
     * Catat pengiriman atau pengambilan. Hanya untuk pesanan yang produksinya selesai.
     */
    public function updatePengiriman(UpdatePengirimanRequest $request, int $id): JsonResponse
    {
        $data = $request->validated();

        return DB::transaction(function () use ($data, $id) {
            $pesanan = $this->pesananAktif($id);
            if ($pesanan->status_pemesanan !== 'Selesai') {
                return $this->errorResponse('Pengiriman baru bisa diisi setelah produksi Selesai.', 422);
            }
            if ($data['ekspedisi'] && $pesanan->metode_pengiriman !== 'kirim') {
                return $this->errorResponse('Pesanan ini diambil di workshop, tidak memakai ekspedisi.', 422);
            }
            if ($data['diterima_tanggal'] && $pesanan->metode_pengiriman === 'kirim' && !$data['dikirim_tanggal']) {
                return $this->errorResponse('Isi tanggal kirim sebelum tanggal diterima.', 422);
            }

            $pesanan->fill($data)->saveOrFail();
            if ($pesanan->wasChanged(['ekspedisi', 'nomor_resi_ekspedisi', 'dikirim_tanggal', 'diterima_tanggal'])) {
                DB::afterCommit(fn () => broadcast(new \App\Events\OrderStatusUpdated($pesanan)));
            }
            // Resi yang dikoreksi dikirim ulang supaya pelanggan tidak melacak nomor yang salah.
            if ($pesanan->dikirim_tanggal && !$pesanan->diterima_tanggal
                && $pesanan->wasChanged(['ekspedisi', 'nomor_resi_ekspedisi', 'dikirim_tanggal'])) {
                $pesanan->kabari(KabarPesanan::DIKIRIM);
            }

            return $this->successResponse(new PesananResource($pesanan), 'Pengiriman tersimpan.');
        });
    }

    private function pesananAktif(int $id): Pemesanan
    {
        $pesanan = Pemesanan::with(['user', 'layanan'])->lockForUpdate()->find($id);
        abort_if(!$pesanan, 404, 'Pesanan tidak ditemukan.');
        abort_if($pesanan->status_pemesanan === 'Dibatalkan', 422, 'Pesanan ini sudah dibatalkan.');

        return $pesanan;
    }

    /**
     * Unduh file desain mockup milik pesanan.
     */
    public function downloadMockup(int $id)
    {
        $pesanan = Pemesanan::find($id);

        if (!$pesanan || !$pesanan->file_desain) {
            return $this->errorResponse('Berkas desain untuk pesanan ini tidak ditemukan.', 404);
        }

        $disk = $pesanan->diskDesain();
        if (!$disk) {
            return $this->errorResponse('Berkas fisik mockup tidak ditemukan di storage server.', 404);
        }

        $path = Storage::disk($disk)->path($pesanan->file_desain);
        $extension = pathinfo($path, PATHINFO_EXTENSION);
        $downloadName = "Mockup_{$pesanan->kode_resi}.{$extension}";

        return response()->download($path, $downloadName);
    }

    /**
     * Unduh invoice atau kuitansi pesanan.
     */
    public function dokumen(int $id, string $jenis)
    {
        return $this->unduhDokumen(Pemesanan::with('user')->find($id), $jenis);
    }

    /**
     * Hapus pesanan yang belum dikonfirmasi atau dibatalkan, selama belum ada pembayaran.
     */
    public function destroy(int $id): JsonResponse
    {
        return DB::transaction(function () use ($id) {
            $pesanan = Pemesanan::lockForUpdate()->find($id);

            if (!$pesanan) {
                return $this->errorResponse('Pesanan tidak ditemukan.', 404);
            }
            if ($alasan = $pesanan->alasanTidakBisaDihapus()) {
                return $this->errorResponse("Pesanan tidak bisa dihapus. {$alasan}", 422);
            }

            $disk = $pesanan->diskDesain();
            $pesanan->delete();
            if ($disk) {
                DB::afterCommit(fn () => Storage::disk($disk)->delete($pesanan->file_desain));
            }

            return $this->successResponse(null, "Data pesanan #{$pesanan->kode_resi} berhasil dihapus dari sistem.");
        });
    }
}

