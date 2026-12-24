<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PesanChat;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class KabarController extends Controller
{
    use ApiResponseTrait;

    /**
     * Isi lonceng milik pengguna yang sedang masuk.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        return $this->successResponse([
            'notifikasi' => $user->notifications()->limit(20)->get()->map(fn ($n) => [
                'id'     => $n->id,
                ...$n->data,
                'dibaca' => $n->read_at !== null,
                'waktu'  => $n->created_at->toIso8601String(),
            ]),
            'belum_dibaca' => $user->unreadNotifications()->count(),
            'chat_belum_dibaca' => PesanChat::belumDibaca($user)->count(),
        ]);
    }

    /**
     * Tandai satu notifikasi, atau semuanya bila id tidak dikirim.
     */
    public function dibaca(Request $request): JsonResponse
    {
        $data = $request->validate(['id' => ['nullable', 'uuid']]);

        $request->user()->unreadNotifications()
            ->when($data['id'] ?? null, fn ($q, $id) => $q->whereKey($id))
            ->update(['read_at' => now()]);

        return $this->index($request);
    }
}
