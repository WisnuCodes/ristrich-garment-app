<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Pesanan\StorePesananRequest;
use App\Http\Resources\PesananResource;
use App\Models\Pemesanan;
use App\Models\StokBahan;
use App\Models\User;
use App\Traits\ApiResponseTrait;
use App\Traits\DokumenPesananTrait;
use App\Traits\FileUploadTrait;
use App\Traits\ResiGeneratorTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PemesananController extends Controller
{
    use ApiResponseTrait, DokumenPesananTrait, FileUploadTrait, ResiGeneratorTrait;

    /**
     * Tampilkan riwayat pesanan pelanggan yang sedang login.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = $user->pemesanan()->with(['layanan', 'klaimGaransi', 'ulasan'])->latest();

        if ($request->filled('status')) {
            $query->where('status_pemesanan', $request->status);
        }

        $pesanan = $query->get();

        return $this->successResponse(
            PesananResource::collection($pesanan),
            'Riwayat pesanan Anda berhasil diambil.'
        );
    }

    /**
     * Buat pemesanan baru dari pelanggan.
     */
    public function store(StorePesananRequest $request): JsonResponse
    {
        $user = $request->user();

        $kodeResi = $this->generateKodeResi();

        $sizes = $request->quantities();
        $totalPcs = array_sum($sizes);
        StokBahan::check($request->jenis_bahan, $sizes);
        $filePath = $this->uploadFile($request->file('file_desain'), 'mockups', 'local');

        $pesanan = Pemesanan::create([
            'kode_resi'        => $kodeResi,
            'user_id'          => $user->id,
            'kategori_pakaian' => $request->kategori_pakaian,
            'jenis_bahan'      => $request->jenis_bahan,
            'warna_kain'       => $request->warna_kain,
            'rincian_ukuran'   => $sizes,
            'detail_produksi'  => $request->input('detail_produksi'),
            'total_pcs'        => $totalPcs,
            'estimasi_harga_satuan' => $request->input('estimasi_harga_satuan'),
            'estimasi_total'   => $request->filled('estimasi_harga_satuan')
                ? (int) $request->input('estimasi_harga_satuan') * $totalPcs
                : null,
            'file_desain'      => $filePath,
            'catatan_pesanan'  => $request->catatan_pesanan,
            ...$request->safe()->only([
                'metode_pengiriman', 'nama_penerima', 'telepon_penerima', 'alamat_pengiriman',
            ]),
            'status_pemesanan' => Pemesanan::PENDING,
            'alasan_batal'     => null,
        ]);

        $pesanan->load('user');
        broadcast(new \App\Events\OrderStatusUpdated($pesanan));
        User::kabariAdmin(
            "Pesanan baru {$kodeResi}",
            "{$user->name} memesan {$totalPcs} pcs {$pesanan->kategori_pakaian}.",
            '/admin/pesanan?cari=' . urlencode($kodeResi)
        );

        return $this->successResponse(
            new PesananResource($pesanan),
            'Pesanan tersimpan dan menunggu konfirmasi admin.',
            201
        );
    }

    /**
     * Unduh desain milik pelanggan sendiri.
     */
    public function desain(Request $request, int $id)
    {
        $pesanan = $request->user()->pemesanan()->find($id);
        $disk = $pesanan?->diskDesain();

        return $disk
            ? Storage::disk($disk)->download($pesanan->file_desain)
            : $this->errorResponse('Berkas desain tidak ditemukan.', 404);
    }

    /**
     * Unduh invoice atau kuitansi pesanan milik pelanggan sendiri.
     */
    public function dokumen(Request $request, int $id, string $jenis)
    {
        return $this->unduhDokumen($request->user()->pemesanan()->find($id), $jenis);
    }

    /**
     * Tampilkan detail pesanan pelanggan.
     */
    public function show(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $pesanan = $user->pemesanan()->find($id);

        if (!$pesanan) {
            return $this->errorResponse('Pesanan tidak ditemukan atau bukan milik Anda.', 404);
        }

        return $this->successResponse(
            new PesananResource($pesanan),
            'Detail pesanan berhasil diambil.'
        );
    }
}

