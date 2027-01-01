<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Models\StokBahan;
use App\Models\User;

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

        $updated = $query->increment('versi', 1, $changes);
        if (!$updated) {
            return $this->errorResponse('Stok telah berubah. Periksa jumlah terbaru sebelum menyimpan kembali.', 409);
        }

        User::segarkanAdmin();

        return $this->successResponse(StokBahan::find($id));
    }
}
