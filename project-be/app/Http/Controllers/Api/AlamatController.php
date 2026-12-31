<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Alamat;
use App\Models\User;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Alamat pengiriman milik pelanggan. Pesanan menyimpan salinannya sendiri,
 * jadi mengubah alamat di sini tidak mengubah pesanan yang sudah masuk.
 */
class AlamatController extends Controller
{
    use ApiResponseTrait;

    public function index(Request $request): JsonResponse
    {
        return $this->daftar($request->user());
    }

    public function store(Request $request): JsonResponse
    {
        return $this->simpan($request, null);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        return $this->simpan($request, $id);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        return DB::transaction(function () use ($request, $id) {
            $user = User::lockForUpdate()->find($request->user()->id);
            $user->alamat()->findOrFail($id)->delete();
            $this->pastikanUtama($user);

            return $this->daftar($user, 'Alamat dihapus.');
        });
    }

    private function simpan(Request $request, ?int $id): JsonResponse
    {
        $data = $request->validate([
            'label'         => ['required', 'string', 'max:30'],
            'nama_penerima' => ['required', 'string', 'max:100'],
            'telepon'       => ['required', 'regex:/^\+?[0-9][0-9 \-]{7,18}$/'],
            'alamat'        => ['required', 'string', 'min:15', 'max:500'],
            'utama'         => ['boolean'],
        ], [
            'label.*'         => 'Beri nama alamat, maksimal 30 karakter. Contoh: Kantor.',
            'nama_penerima.*' => 'Isi nama penerima, maksimal 100 karakter.',
            'telepon.*'       => 'Isi nomor telepon penerima yang benar.',
            'alamat.*'        => 'Isi alamat lengkap, 15 sampai 500 karakter.',
        ]);

        // Baris pengguna dikunci supaya dua penyimpanan bersamaan tidak menghasilkan dua alamat utama.
        return DB::transaction(function () use ($request, $data, $id) {
            $user = User::lockForUpdate()->find($request->user()->id);
            if (!$id && $user->alamat()->count() >= Alamat::MAKS) {
                return $this->errorResponse('Maksimal ' . Alamat::MAKS . ' alamat. Hapus alamat yang tidak dipakai dulu.', 422);
            }

            $alamat = $id ? $user->alamat()->findOrFail($id) : $user->alamat()->make();
            $alamat->fill($data)->saveOrFail();
            if ($alamat->utama) {
                $user->alamat()->whereKeyNot($alamat->id)->update(['utama' => false]);
            }
            $this->pastikanUtama($user);

            return $this->daftar($user, 'Alamat tersimpan.');
        });
    }

    private function pastikanUtama(User $user): void
    {
        if (!$user->alamat()->where('utama', true)->exists()) {
            $user->alamat()->oldest('id')->first()?->update(['utama' => true]);
        }
    }

    private function daftar(User $user, string $pesan = 'Daftar alamat berhasil diambil.'): JsonResponse
    {
        return $this->successResponse($user->alamat()->orderByDesc('utama')->oldest('id')->get(), $pesan);
    }
}
