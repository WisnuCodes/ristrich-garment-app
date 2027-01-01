<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\StokBahan;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class StokBahanController extends Controller
{
    use ApiResponseTrait;

    public function index(): JsonResponse
    {
        return $this->successResponse(StokBahan::orderBy('id')->get());
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $keys = implode(',', StokBahan::SIZES);
        $input = $request->validate([
            'tersedia' => ['required_without:ukuran', 'prohibits:ukuran', 'integer', 'min:0', 'max:10000000'],
            'ukuran' => ['required_without:tersedia', "array:$keys", "required_array_keys:$keys"],
            'ukuran.*' => ['required', 'integer', 'min:0', 'max:10000000'],
            'batas_menipis' => ['sometimes', 'required', 'integer', 'min:0', 'max:10000000'],
            'versi' => ['required', 'integer', 'min:0'],
            'catatan' => ['nullable', 'string', 'max:200'],
        ]);

        $query = StokBahan::whereKey($id)->where('versi', $input['versi']);
        if (isset($input['ukuran'])) {
            $sizes = array_map('intval', $input['ukuran']);
            $changes = ['ukuran' => json_encode($sizes), 'tersedia' => array_sum($sizes)];
        } else {
            // Older clients may only edit materials that still use a shared balance.
            $query->whereNull('ukuran');
            $changes = ['tersedia' => $input['tersedia']];
        }

        $changes += array_intersect_key($input, ['batas_menipis' => true]);

        $stok = DB::transaction(function () use ($query, $changes, $input, $id) {
            $lama = StokBahan::lockForUpdate()->find($id);
            if (!$query->increment('versi', 1, $changes)) {
                return null;
            }
            $baru = $lama->fresh();
            $baru->catat('ubah', $lama->tersedia, $lama->ukuran, ['catatan' => $input['catatan'] ?? null]);

            return $baru;
        });
        if (!$stok) {
            return $this->errorResponse('Stok telah berubah. Periksa jumlah terbaru sebelum menyimpan kembali.', 409);
        }

        User::segarkanAdmin();

        return $this->successResponse($stok);
    }

    /**
     * Keluar masuk satu bahan, yang terbaru lebih dulu, beserta jumlahnya dalam 30 hari terakhir.
     */
    public function riwayat(int $id): JsonResponse
    {
        $stok = StokBahan::find($id);
        if (!$stok) {
            return $this->errorResponse('Bahan tidak ditemukan.', 404);
        }

        $halaman = $stok->riwayat()->with('user:id,name')->paginate(20);
        $sebulan = $stok->riwayat()->where('created_at', '>=', now()->subDays(30))->reorder()
            ->selectRaw('COALESCE(SUM(CASE WHEN perubahan > 0 THEN perubahan ELSE 0 END), 0) AS masuk')
            ->selectRaw('COALESCE(SUM(CASE WHEN perubahan < 0 THEN -perubahan ELSE 0 END), 0) AS keluar')
            ->first();

        return response()->json([
            'success' => true,
            'data' => $halaman->getCollection()->map(fn ($r) => [
                ...$r->only(['id', 'jenis', 'perubahan', 'sisa', 'kode_resi', 'catatan']),
                'ukuran' => $r->ukuran ? (object) $r->ukuran : null,
                'oleh' => $r->user?->name,
                'created_at' => $r->created_at->toIso8601String(),
            ]),
            'meta' => [
                'total' => $halaman->total(),
                'last_page' => $halaman->lastPage(),
                'masuk' => (int) $sebulan->masuk,
                'keluar' => (int) $sebulan->keluar,
            ],
        ]);
    }
}
