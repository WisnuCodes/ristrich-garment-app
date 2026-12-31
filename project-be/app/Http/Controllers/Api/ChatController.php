<?php

namespace App\Http\Controllers\Api;

use App\Events\KabarPribadi;
use App\Http\Controllers\Controller;
use App\Models\PesanChat;
use App\Models\User;
use App\Traits\ApiResponseTrait;
use App\Traits\FileUploadTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

/**
 * Percakapan pelanggan dengan admin. Rute pelanggan tidak membawa id, jadi
 * selalu mengarah ke percakapannya sendiri.
 */
class ChatController extends Controller
{
    use ApiResponseTrait, FileUploadTrait;

    private const PER_MUAT = 30;

    /**
     * Admin: daftar percakapan, yang terbaru di atas.
     */
    public function daftar(Request $request): JsonResponse
    {
        $cari = $request->string('cari')->trim()->value();

        // shortcut: 50 percakapan terbaru, yang lebih lama lewat pencarian; beri halaman jika itu tidak cukup.
        $pelanggan = User::where('role', 'pelanggan')
            ->whereHas('chat')
            ->when($cari, fn ($q) => $q->where(fn ($q) => $q
                ->where('name', 'like', "%{$cari}%")
                ->orWhere('phone_number', 'like', "%{$cari}%")
                ->orWhere('email', 'like', "%{$cari}%")))
            ->withMax('chat', 'id')
            ->withCount(['chat as belum_dibaca' => fn ($q) => $q->where('dari_admin', false)->whereNull('dibaca_pada')])
            ->orderByDesc('chat_max_id')
            ->limit(50)
            ->get();
        $terakhir = PesanChat::whereKey($pelanggan->pluck('chat_max_id'))->get()->keyBy('pelanggan_id');

        return $this->successResponse($pelanggan->map(fn (User $p) => [
            'id'           => $p->id,
            'nama'         => $p->name,
            'belum_dibaca' => $p->belum_dibaca,
            'isi'          => $terakhir[$p->id]->isi,
            'dari_admin'   => $terakhir[$p->id]->dari_admin,
            'waktu'        => $terakhir[$p->id]->created_at->toIso8601String(),
        ]));
    }

    /**
     * Isi percakapan: 30 pesan terakhir, pesan sebelum id tertentu, atau pesan setelahnya.
     */
    public function index(Request $request, ?int $pelanggan = null): JsonResponse
    {
        $data = $request->validate(['sebelum' => ['nullable', 'integer'], 'sesudah' => ['nullable', 'integer']]);
        $user = $request->user();
        $pemilik = $this->pemilik($request, $pelanggan);
        $query = $pemilik->chat()->with('pengirim:id,name');
        $adaLama = false;

        if (isset($data['sesudah'])) {
            $pesan = $query->where('id', '>', $data['sesudah'])->orderBy('id')->limit(100)->get();
        } else {
            $pesan = $query->when($data['sebelum'] ?? null, fn ($q, $id) => $q->where('id', '<', $id))
                ->orderByDesc('id')->limit(self::PER_MUAT + 1)->get();
            $adaLama = $pesan->count() > self::PER_MUAT;
            $pesan = $pesan->take(self::PER_MUAT)->reverse()->values();
        }

        return $this->successResponse([
            'pelanggan'     => $pemilik->only(['id', 'name', 'phone_number', 'email']) + ['total_pesanan' => $pemilik->pemesanan()->count()],
            'pesan'         => $pesan->map(fn (PesanChat $p) => $this->bentuk($p, $user)),
            'ada_lama'      => $adaLama,
            'dibaca_sampai' => $pemilik->chat()->where('dari_admin', $user->isAdmin())->whereNotNull('dibaca_pada')->max('id') ?? 0,
        ]);
    }

    public function store(Request $request, ?int $pelanggan = null): JsonResponse
    {
        $data = $request->validate([
            'isi'  => ['nullable', 'required_without:foto', 'string', 'max:2000'],
            'foto' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
        ], [
            'isi.required_without' => 'Tulis pesan atau lampirkan foto.',
            'isi.max'              => 'Pesan maksimal 2000 karakter.',
            'foto.*'               => 'Foto harus JPG, PNG, atau WebP, maksimal 5 MB.',
        ]);
        $user = $request->user();
        $pemilik = $this->pemilik($request, $pelanggan);

        $pesan = $pemilik->chat()->create([
            'pengirim_id' => $user->id,
            'dari_admin'  => $user->isAdmin(),
            'isi'         => $data['isi'] ?? null,
            'foto'        => $request->hasFile('foto') ? $this->uploadFile($request->file('foto'), 'chat', 'local') : null,
        ]);
        $this->siarkan($pemilik);

        return $this->successResponse($this->bentuk($pesan->setRelation('pengirim', $user), $user), 'Pesan terkirim.', 201);
    }

    public function dibaca(Request $request, ?int $pelanggan = null): JsonResponse
    {
        $sampai = $request->validate(['sampai' => ['required', 'integer']])['sampai'];
        $pemilik = $this->pemilik($request, $pelanggan);

        $berubah = PesanChat::belumDibaca($request->user())
            ->where('pelanggan_id', $pemilik->id)
            ->where('id', '<=', $sampai)
            ->update(['dibaca_pada' => now()]);
        if ($berubah) {
            $this->siarkan($pemilik);
        }

        return $this->successResponse();
    }

    public function foto(Request $request, int $id)
    {
        $user = $request->user();
        $pesan = PesanChat::whereNotNull('foto')
            ->when(!$user->isAdmin(), fn ($q) => $q->where('pelanggan_id', $user->id))
            ->findOrFail($id);
        abort_unless(Storage::disk('local')->exists($pesan->foto), 404);

        return Storage::disk('local')->response($pesan->foto);
    }

    private function pemilik(Request $request, ?int $pelanggan): User
    {
        return $request->user()->isAdmin()
            ? User::where('role', 'pelanggan')->findOrFail($pelanggan)
            : $request->user();
    }

    private function siarkan(User $pemilik): void
    {
        defer(fn () => broadcast(new KabarPribadi(
            [$pemilik->id, ...User::where('role', 'admin')->pluck('id')],
            'chat',
            ['pelanggan_id' => $pemilik->id]
        )));
    }

    private function bentuk(PesanChat $pesan, User $user): array
    {
        return [
            'id'    => $pesan->id,
            'saya'  => $pesan->dari_admin === $user->isAdmin(),
            'nama'  => $pesan->pengirim?->name ?? 'Admin',
            'isi'   => $pesan->isi,
            'foto'  => $pesan->foto !== null,
            'waktu' => $pesan->created_at->toIso8601String(),
        ];
    }
}
