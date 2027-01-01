<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\KlaimGaransiResource;
use App\Models\KlaimGaransi;
use App\Models\User;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class GaransiController extends Controller
{
    use ApiResponseTrait;

    private const TIPE_BUKTI = 'image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm';

    /**
     * Pelanggan mengajukan klaim untuk pesanannya sendiri.
     */
    public function store(Request $request, int $id): JsonResponse
    {
        // Baris pesanan dikunci supaya klik ganda tidak membuat dua klaim.
        return DB::transaction(function () use ($request, $id) {
            $pesanan = $request->user()->pemesanan()->lockForUpdate()->findOrFail($id);
            if (!$pesanan->bisaKlaim()) {
                return $this->errorResponse($pesanan->sudahDiTangan()
                    ? 'Klaim sebelumnya untuk pesanan ini masih berjalan.'
                    : 'Klaim garansi bisa diajukan setelah pesanan selesai dan dikirim.', 422);
            }

            $data = $request->validate([
                'masalah'    => ['required', Rule::in(KlaimGaransi::MASALAH)],
                'jumlah_pcs' => ['required', 'integer', 'min:1', "max:{$pesanan->total_pcs}"],
                'keterangan' => ['required', 'string', 'min:10', 'max:1000'],
                'foto'       => ['required', 'array', 'min:1', 'max:4', function ($kolom, $nilai, $gagal) {
                    if (is_array($nilai) && count(array_filter($nilai, $this->video(...))) > 1) {
                        $gagal('Hanya 1 video per klaim.');
                    }
                }],
                'foto.*'     => ['file', 'mimetypes:' . self::TIPE_BUKTI, function ($kolom, $nilai, $gagal) {
                    $maks = $this->video($nilai) ? 50 : 5;
                    if ($nilai instanceof UploadedFile && $nilai->getSize() > $maks * 1024 * 1024) {
                        $gagal($maks === 50 ? 'Video maksimal 50 MB.' : 'Foto maksimal 5 MB.');
                    }
                }],
            ], [
                'masalah.*'    => 'Pilih masalah yang ditemukan.',
                'jumlah_pcs.*' => "Isi jumlah pakaian bermasalah, 1 sampai {$pesanan->total_pcs} pcs.",
                'keterangan.*' => 'Jelaskan masalahnya, 10 sampai 1000 karakter.',
                'foto.required' => 'Foto atau video bukti wajib dilampirkan, minimal 1.',
                'foto.max'      => 'Lampirkan paling banyak 4 berkas.',
                'foto.*.file'      => 'Bukti harus foto JPG, PNG, WebP, atau video MP4, MOV, WebM.',
                'foto.*.mimetypes' => 'Bukti harus foto JPG, PNG, WebP, atau video MP4, MOV, WebM.',
            ]);

            $klaim = $pesanan->klaimGaransi()->create([
                ...$data,
                'foto'   => array_map(fn (UploadedFile $f) => $f->store('garansi', 'local'), array_values($request->file('foto'))),
                'status' => KlaimGaransi::DIPERIKSA,
            ]);
            User::kabariAdmin(
                "Klaim garansi baru {$pesanan->kode_resi}",
                "{$request->user()->name}: {$klaim->masalah}, {$klaim->jumlah_pcs} pcs.",
                "/admin/garansi?buka={$klaim->id}"
            );

            return $this->successResponse(new KlaimGaransiResource($klaim), 'Klaim garansi terkirim.', 201);
        });
    }

    private function video(mixed $berkas): bool
    {
        return $berkas instanceof UploadedFile && str_starts_with((string) $berkas->getMimeType(), 'video/');
    }

    public function foto(Request $request, int $id, int $urutan)
    {
        $user = $request->user();
        $klaim = KlaimGaransi::when(!$user->isAdmin(), fn ($q) => $q->whereRelation('pemesanan', 'user_id', $user->id))->findOrFail($id);
        $foto = $klaim->foto[$urutan] ?? null;
        abort_unless($foto && Storage::disk('local')->exists($foto), 404);

        return Storage::disk('local')->response($foto);
    }

    /**
     * Admin: daftar klaim, yang terbaru di atas.
     */
    public function index(Request $request): JsonResponse
    {
        $klaim = KlaimGaransi::with('pemesanan.user')
            ->when($request->query('status'), fn ($q, $status) => $q->where('status', $status))
            ->latest('id')
            ->paginate(20);

        return response()->json([
            'success' => true,
            'data'    => KlaimGaransiResource::collection($klaim->items()),
            'meta'    => ['current_page' => $klaim->currentPage(), 'last_page' => $klaim->lastPage(), 'total' => $klaim->total()],
            'jumlah'  => (object) KlaimGaransi::selectRaw('status, count(*) as n')->groupBy('status')->pluck('n', 'status')->all(),
        ]);
    }

    public function show(int $id): JsonResponse
    {
        return $this->successResponse(new KlaimGaransiResource(KlaimGaransi::with('pemesanan.user')->findOrFail($id)));
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'status'    => ['required', Rule::in([KlaimGaransi::DISETUJUI, KlaimGaransi::DITOLAK, KlaimGaransi::SELESAI])],
            'tanggapan' => ['nullable', Rule::requiredIf($request->status !== KlaimGaransi::SELESAI), 'string', 'min:10', 'max:1000'],
        ], ['tanggapan.*' => 'Tulis penjelasan untuk pelanggan, 10 sampai 1000 karakter.']);

        $klaim = DB::transaction(function () use ($id, $data) {
            $klaim = KlaimGaransi::with('pemesanan.user')->lockForUpdate()->findOrFail($id);
            if (!in_array($data['status'], KlaimGaransi::LANJUTAN[$klaim->status], true)) {
                return null;
            }
            // Tanpa catatan penutup, penjelasan saat klaim disetujui tetap tersimpan.
            $klaim->update(array_filter($data));

            return $klaim;
        });
        if (!$klaim) {
            return $this->errorResponse('Status klaim sudah berubah. Muat ulang daftar klaim.', 409);
        }
        $klaim->kabariPelanggan();

        return $this->successResponse(new KlaimGaransiResource($klaim), 'Klaim garansi diperbarui.');
    }
}
