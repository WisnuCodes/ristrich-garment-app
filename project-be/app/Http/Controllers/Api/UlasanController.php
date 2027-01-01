<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\UlasanResource;
use App\Models\Ulasan;
use App\Models\User;
use App\Notifications\Lonceng;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class UlasanController extends Controller
{
    use ApiResponseTrait;

    /**
     * Ulasan yang tampil di situs, beserta ringkasan nilainya.
     */
    public function index(Request $request): JsonResponse
    {
        return $this->halaman(Ulasan::where('tampil', true)->with('pemesanan'), min($request->integer('per_page', 9), 30), $this->ringkasan());
    }

    /**
     * Nilai rata-rata dan sebarannya, hanya dari ulasan yang tampil di situs.
     */
    private function ringkasan(): array
    {
        $jumlah = Ulasan::where('tampil', true)->groupBy('nilai')->selectRaw('nilai, count(*) as jumlah')->pluck('jumlah', 'nilai');
        $total = $jumlah->sum();

        return [
            'rata_rata' => $total ? round($jumlah->map(fn ($n, $nilai) => $n * $nilai)->sum() / $total, 1) : null,
            'sebaran'   => collect([5, 4, 3, 2, 1])->map(fn ($nilai) => ['nilai' => $nilai, 'jumlah' => (int) ($jumlah[$nilai] ?? 0)]),
        ];
    }

    /**
     * Pelanggan menulis atau mengubah ulasan untuk pesanannya sendiri.
     */
    public function store(Request $request, int $id): JsonResponse
    {
        $pesanan = $request->user()->pemesanan()->findOrFail($id);
        if (!$pesanan->sudahDiTangan()) {
            return $this->errorResponse('Ulasan bisa ditulis setelah pesanan selesai dan dikirim.', 422);
        }

        $data = $request->validate([
            'nilai'       => ['required', 'integer', 'between:1,5'],
            'isi'         => ['required', 'string', 'min:10', 'max:1000'],
            'nama_tampil' => ['required', 'string', 'min:2', 'max:60'],
        ], [
            'nilai.*'       => 'Pilih nilai 1 sampai 5 bintang.',
            'isi.*'         => 'Tulis ulasan, 10 sampai 1000 karakter.',
            'nama_tampil.*' => 'Isi nama yang ditampilkan, 2 sampai 60 karakter.',
        ]);

        $ulasan = $pesanan->ulasan()->updateOrCreate([], $data);
        if ($ulasan->wasRecentlyCreated || $ulasan->wasChanged()) {
            User::kabariAdmin(
                ($ulasan->wasRecentlyCreated ? 'Ulasan baru' : 'Ulasan diubah') . " {$pesanan->kode_resi}",
                "{$request->user()->name} memberi {$ulasan->nilai} dari 5 bintang.",
                '/admin/ulasan'
            );
        }

        return $this->successResponse(new UlasanResource($ulasan), 'Ulasan tersimpan.', $ulasan->wasRecentlyCreated ? 201 : 200);
    }

    public function daftarAdmin(Request $request): JsonResponse
    {
        $saringan = [
            'perlu'    => fn () => Ulasan::where('tampil', true)->whereNull('balasan'),
            'dibalas'  => fn () => Ulasan::whereNotNull('balasan'),
            'sembunyi' => fn () => Ulasan::where('tampil', false),
        ];
        $pilihan = $saringan[$request->string('saring')->value()] ?? fn () => Ulasan::query();

        return $this->halaman($pilihan()->with('pemesanan.user'), 20, $this->ringkasan() + [
            'jumlah' => ['semua' => Ulasan::count()] + array_map(fn ($query) => $query()->count(), $saringan),
        ]);
    }

    /**
     * Admin membalas ulasan, atau menyembunyikannya dari situs.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $data = $request->validate([
            'balasan' => ['sometimes', 'nullable', 'string', 'max:1000'],
            'tampil'  => ['sometimes', 'boolean'],
        ], ['balasan.*' => 'Balasan maksimal 1000 karakter.']);

        $ulasan = Ulasan::with('pemesanan.user')->findOrFail($id);
        $ulasan->update($data);

        if ($ulasan->wasChanged('balasan') && $ulasan->balasan) {
            $pesanan = $ulasan->pemesanan;
            defer(fn () => $pesanan->user?->notify(new Lonceng(
                "Ulasan Anda dibalas ({$pesanan->kode_resi})",
                $ulasan->balasan,
                "/riwayat?buka={$pesanan->id}"
            )));
        }

        return $this->successResponse(new UlasanResource($ulasan), 'Ulasan diperbarui.');
    }

    private function halaman($query, int $jumlah, array $tambahan = []): JsonResponse
    {
        $ulasan = $query->latest('id')->paginate(max($jumlah, 1));

        return response()->json([
            'success' => true,
            'data'    => UlasanResource::collection($ulasan->items()),
            'meta'    => ['current_page' => $ulasan->currentPage(), 'last_page' => $ulasan->lastPage(), 'total' => $ulasan->total()] + $tambahan,
        ]);
    }
}
