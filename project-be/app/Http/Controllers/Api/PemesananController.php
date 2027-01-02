<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Pesanan\StorePesananRequest;
use App\Http\Resources\PesananResource;
use App\Models\Pemesanan;
use App\Models\StokBahan;
use App\Models\User;
use App\Services\HargaPesanan;
use App\Traits\ApiResponseTrait;
use App\Traits\DokumenPesananTrait;
use App\Traits\FileUploadTrait;
use App\Traits\ResiGeneratorTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PemesananController extends Controller
{
    use ApiResponseTrait, DokumenPesananTrait, FileUploadTrait, ResiGeneratorTrait;

    /**
     * Tampilkan riwayat pesanan pelanggan yang sedang login.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = $user->pemesanan()->with(['layanan', 'klaimGaransi', 'ulasan', 'pembayaran'])->latest();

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

        $data = $this->dataPesanan($request);
        StokBahan::check($request->jenis_bahan, $data['rincian_ukuran']);
        $filePath = $request->hasFile('file_desain')
            ? $this->uploadFile($request->file('file_desain'), 'mockups', 'local')
            : $this->salinDesain($user->pemesanan()->find($request->desain_dari));

        $pesanan = Pemesanan::create([
            ...$data,
            'kode_resi'        => $kodeResi,
            'user_id'          => $user->id,
            'file_desain'      => $filePath,
            'status_pemesanan' => Pemesanan::PENDING,
        ]);

        $pesanan->load('user');
        broadcast(new \App\Events\OrderStatusUpdated($pesanan));
        User::kabariAdmin(
            "Pesanan baru {$kodeResi}",
            "{$user->name} memesan {$pesanan->total_pcs} pcs {$pesanan->kategori_pakaian}.",
            '/admin/pesanan?cari=' . urlencode($kodeResi)
        );

        return $this->successResponse(
            new PesananResource($pesanan),
            'Pesanan tersimpan dan menunggu konfirmasi admin.',
            201
        );
    }

    /**
     * Ubah rincian pesanan yang belum dikonfirmasi admin.
     */
    public function update(StorePesananRequest $request, int $id): JsonResponse
    {
        return DB::transaction(function () use ($request, $id) {
            $pesanan = $request->user()->pemesanan()->lockForUpdate()->findOrFail($id);
            if (!$pesanan->bisaDiubahPelanggan()) {
                return $this->errorResponse('Pesanan ini sudah diproses admin, jadi rinciannya tidak bisa diubah lagi. Hubungi admin lewat chat.', 422);
            }

            $data = $this->dataPesanan($request);
            StokBahan::check($request->jenis_bahan, $data['rincian_ukuran']);

            if ($request->hasFile('file_desain')) {
                $lama = [$pesanan->diskDesain(), $pesanan->file_desain];
                $data['file_desain'] = $this->uploadFile($request->file('file_desain'), 'mockups', 'local');
                DB::afterCommit(fn () => $lama[0] && Storage::disk($lama[0])->delete($lama[1]));
            }
            $pesanan->update($data);
            defer(fn () => rescue(fn () => $pesanan->tutupPembayaranLama()));

            $this->kabarkan($pesanan, 'diubah pelanggan', 'mengubah rincian pesanan menjadi ' . "{$pesanan->total_pcs} pcs {$pesanan->kategori_pakaian}.");

            return $this->successResponse(new PesananResource($pesanan), 'Perubahan pesanan tersimpan.');
        });
    }

    /**
     * Batalkan pesanan sendiri. Alasan wajib supaya admin tahu penyebabnya.
     */
    public function batal(Request $request, int $id): JsonResponse
    {
        $alasan = $request->validate(['alasan' => ['required', 'string', 'min:5', 'max:300']], [
            'alasan.required' => 'Pilih atau tulis alasan pembatalan.',
            'alasan.min'      => 'Tulis alasan minimal 5 karakter.',
            'alasan.max'      => 'Alasan maksimal 300 karakter.',
        ])['alasan'];

        return DB::transaction(function () use ($request, $id, $alasan) {
            $pesanan = $request->user()->pemesanan()->lockForUpdate()->findOrFail($id);
            if (!$pesanan->bisaDibatalkanPelanggan()) {
                return $this->errorResponse('Pesanan ini sudah diproses admin, jadi tidak bisa dibatalkan sendiri. Hubungi admin lewat chat.', 422);
            }

            $pesanan->aturJadwal('Dibatalkan', null, null);
            $pesanan->fill([
                'status_pemesanan' => 'Dibatalkan', 'alasan_batal' => $alasan, 'dibatalkan_oleh' => 'pelanggan',
            ])->saveOrFail();
            defer(fn () => rescue(fn () => $pesanan->tutupPembayaranLama()));

            $this->kabarkan($pesanan, 'dibatalkan pelanggan', "membatalkan pesanan. Alasan: {$alasan}");

            return $this->successResponse(new PesananResource($pesanan), "Pesanan {$pesanan->kode_resi} dibatalkan.");
        });
    }

    /**
     * Isi pesanan dari formulir, dipakai saat membuat dan mengubah.
     */
    private function dataPesanan(StorePesananRequest $request): array
    {
        $sizes = $request->quantities();
        $total = array_sum($sizes);
        $satuan = HargaPesanan::satuan($request->kategori_pakaian, $request->jenis_bahan, $request->input('detail_produksi'), $total);
        // Di luar daftar tarif, angka dari formulir hanya perkiraan dan harganya ditetapkan admin.
        $perkiraan = $satuan ?? ($request->filled('estimasi_harga_satuan') ? (int) $request->input('estimasi_harga_satuan') : null);

        return [
            ...$request->safe()->only(['kategori_pakaian', 'jenis_bahan', 'warna_kain', 'metode_pengiriman']),
            'rincian_ukuran'   => $sizes,
            'detail_produksi'  => $request->input('detail_produksi'),
            'total_pcs'        => $total,
            'estimasi_harga_satuan' => $perkiraan,
            'estimasi_total'   => $perkiraan === null ? null : $perkiraan * $total,
            'harga_final'      => $satuan === null ? null : $satuan * $total,
            'catatan_pesanan'  => $request->catatan_pesanan,
            // Kosong saat diambil di workshop, supaya alamat lama tidak tertinggal.
            'nama_penerima'     => $request->safe()['nama_penerima'] ?? null,
            'telepon_penerima'  => $request->safe()['telepon_penerima'] ?? null,
            'alamat_pengiriman' => $request->safe()['alamat_pengiriman'] ?? null,
        ];
    }

    /**
     * Berkas disalin, jadi menghapus pesanan lama tidak menghilangkan desain pesanan baru.
     */
    private function salinDesain(?Pemesanan $lama): string
    {
        $disk = $lama?->diskDesain();
        $tujuan = 'mockups/' . Str::uuid() . '.' . pathinfo((string) $lama?->file_desain, PATHINFO_EXTENSION);
        if (!$disk || !Storage::disk('local')->put($tujuan, Storage::disk($disk)->readStream($lama->file_desain))) {
            throw ValidationException::withMessages([
                'file_desain' => ['Desain dari pesanan lama tidak ditemukan. Unggah ulang berkasnya.'],
            ]);
        }

        return $tujuan;
    }

    private function kabarkan(Pemesanan $pesanan, string $judul, string $isi): void
    {
        $pesanan->load('user');
        DB::afterCommit(function () use ($pesanan, $judul, $isi) {
            broadcast(new \App\Events\OrderStatusUpdated($pesanan));
            User::kabariAdmin(
                "Pesanan {$pesanan->kode_resi} {$judul}",
                "{$pesanan->user->name} {$isi}",
                '/admin/pesanan?cari=' . urlencode($pesanan->kode_resi)
            );
        });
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

