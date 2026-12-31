<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Pemesanan;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class KalenderController extends Controller
{
    use ApiResponseTrait;

    /**
     * Target selesai dalam satu bulan, ditambah semua pesanan yang lewat target.
     */
    public function index(Request $request): JsonResponse
    {
        $bulan = $request->validate(['bulan' => ['required', 'date_format:Y-m']])['bulan'];
        $hariIni = now('Asia/Jakarta')->toDateString();
        $awal = Carbon::createFromFormat('!Y-m', $bulan);

        $pesanan = Pemesanan::with('user:id,name')->where('status_pemesanan', '!=', 'Dibatalkan')->orderBy('target_selesai')->orderBy('id');
        $ringkas = fn (Pemesanan $p) => [
            ...$p->only(['id', 'kode_resi', 'kategori_pakaian', 'total_pcs', 'status_pemesanan']),
            'pelanggan'      => $p->user?->name,
            'target_selesai' => $p->target_selesai->toDateString(),
            'terlambat'      => $p->status_pemesanan !== 'Selesai' && $p->target_selesai->toDateString() < $hariIni,
        ];

        return $this->successResponse([
            'hari_ini'  => $hariIni,
            'pesanan'   => (clone $pesanan)
                ->whereDate('target_selesai', '>=', $awal->toDateString())
                ->whereDate('target_selesai', '<=', $awal->copy()->endOfMonth()->toDateString())
                ->get()->map($ringkas),
            'terlambat' => (clone $pesanan)
                ->where('status_pemesanan', '!=', 'Selesai')->whereDate('target_selesai', '<', $hariIni)
                ->get()->map($ringkas),
        ]);
    }
}
