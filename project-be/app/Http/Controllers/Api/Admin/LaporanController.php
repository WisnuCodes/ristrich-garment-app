<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Pemesanan;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LaporanController extends Controller
{
    use ApiResponseTrait;

    /**
     * Penjualan per bulan dalam satu tahun. Omzet dicatat di bulan pesanan masuk, uang masuk
     * di tanggal DP dan pelunasannya. Yang tidak dihitung: pesanan batal, yang belum punya harga,
     * dan yang belum dikonfirmasi admin selama belum dibayar.
     */
    public function index(Request $request): JsonResponse
    {
        $sekarang = now('Asia/Jakarta');
        $tahun = (int) ($request->validate(['tahun' => ['sometimes', 'integer', 'min:2000', 'max:2100']])['tahun'] ?? $sekarang->year);

        $bulan = [];
        for ($b = 1; $b <= ($tahun === $sekarang->year ? $sekarang->month : 12); $b++) {
            $bulan[sprintf('%d-%02d', $tahun, $b)] = ['pesanan' => 0, 'pcs' => 0, 'omzet' => 0, 'uang_masuk' => 0];
        }
        $produk = [];
        $sisaTagihan = 0;
        $tahunAwal = $sekarang->year;

        $pesanan = Pemesanan::whereNotNull('harga_final')->where('status_pemesanan', '!=', 'Dibatalkan')
            ->where(fn ($q) => $q->where('status_pemesanan', '!=', Pemesanan::PENDING)->orWhereNotNull('dp_tanggal')->orWhereNotNull('lunas_tanggal'))
            ->select('id', 'kategori_pakaian', 'total_pcs', 'harga_final', 'dp_nominal', 'dp_tanggal', 'lunas_tanggal', 'created_at')
            ->lazyById();

        foreach ($pesanan as $p) {
            $masuk = $p->created_at->setTimezone('Asia/Jakarta');
            $tahunAwal = min($tahunAwal, $masuk->year);
            $dp = $p->dp_tanggal ? $p->dp_nominal : 0;
            $sisaTagihan += $p->lunas_tanggal ? 0 : $p->harga_final - $dp;

            if (isset($bulan[$kunci = $masuk->format('Y-m')])) {
                $bulan[$kunci]['pesanan']++;
                $bulan[$kunci]['pcs'] += $p->total_pcs;
                $bulan[$kunci]['omzet'] += $p->harga_final;

                $produk[$p->kategori_pakaian] ??= ['nama' => $p->kategori_pakaian, 'pcs' => 0, 'omzet' => 0];
                $produk[$p->kategori_pakaian]['pcs'] += $p->total_pcs;
                $produk[$p->kategori_pakaian]['omzet'] += $p->harga_final;
            }
            if ($dp && isset($bulan[$kunci = $p->dp_tanggal->format('Y-m')])) {
                $bulan[$kunci]['uang_masuk'] += $dp;
            }
            if ($p->lunas_tanggal && isset($bulan[$kunci = $p->lunas_tanggal->format('Y-m')])) {
                $bulan[$kunci]['uang_masuk'] += $p->harga_final - $dp;
            }
        }

        return $this->successResponse([
            'tahun'          => $tahun,
            'pilihan_tahun'  => range($sekarang->year, $tahunAwal),
            'bulan'          => array_map(fn ($kunci, $isi) => ['bulan' => $kunci] + $isi, array_keys($bulan), $bulan),
            'produk'         => collect($produk)->sortByDesc('omzet')->take(5)->values(),
            'sisa_tagihan'   => $sisaTagihan,
        ], 'Laporan penjualan berhasil diambil.');
    }
}
