<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\AturSandiRequest;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\UbahProfilRequest;
use App\Http\Requests\Auth\UbahSandiRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use App\Traits\ApiResponseTrait;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;

class AuthController extends Controller
{
    use ApiResponseTrait;

    /**
     * Registrasi pelanggan baru.
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = User::create([
            'name'         => $request->name,
            'email'        => $request->email,
            'phone_number' => $request->phone_number,
            'password'     => Hash::make($request->password),
            'role'         => 'pelanggan',
        ]);

        $token = $user->createToken('ristrich_auth_token')->plainTextToken;

        return $this->successResponse([
            'user'  => new UserResource($user),
            'token' => $token,
        ], 'Pendaftaran akun berhasil. Selamat datang di CV Ristrich Garment!', 201);
    }

    /**
     * Login pengguna (Admin / Pelanggan).
     */
    public function login(LoginRequest $request): JsonResponse
    {
        $user = User::where('email', $request->email)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            return $this->errorResponse('Kombinasi email dan kata sandi tidak cocok.', 401);
        }

        // Hapus token lama jika ada agar lebih aman
        $user->tokens()->delete();

        $token = $user->createToken('ristrich_auth_token')->plainTextToken;

        return $this->successResponse([
            'user'  => new UserResource($user),
            'token' => $token,
        ], 'Login berhasil. Selamat datang kembali!');
    }

    /**
     * Kirim tautan atur ulang kata sandi. Jawabannya selalu sama supaya
     * orang lain tidak bisa menebak email mana yang terdaftar.
     */
    public function lupaSandi(Request $request): JsonResponse
    {
        $data = $request->validate(['email' => ['required', 'email']], [
            'email.*' => 'Isi alamat email yang valid.',
        ]);

        defer(fn () => Password::sendResetLink($data));

        return $this->successResponse(null, 'Jika email itu terdaftar, tautan untuk membuat kata sandi baru sudah kami kirim.');
    }

    /**
     * Simpan kata sandi baru dari tautan email, lalu akhiri semua sesi lama.
     */
    public function aturSandi(AturSandiRequest $request): JsonResponse
    {
        $status = Password::reset($request->validated(), function (User $user, string $password) {
            $user->update(['password' => $password]);
            $user->tokens()->delete();
        });

        return $status === Password::PASSWORD_RESET
            ? $this->successResponse(null, 'Kata sandi baru tersimpan. Silakan masuk.')
            : $this->errorResponse('Tautan ini tidak berlaku lagi. Minta tautan baru, lalu coba lagi.', 422);
    }

    public function ubahProfil(UbahProfilRequest $request): JsonResponse
    {
        $request->user()->update($request->safe()->only(['name', 'email', 'phone_number']));

        return $this->successResponse(new UserResource($request->user()), 'Profil tersimpan.');
    }

    /**
     * Ganti kata sandi dan keluarkan perangkat lain.
     */
    public function ubahSandi(UbahSandiRequest $request): JsonResponse
    {
        $user = $request->user();
        $user->update(['password' => $request->password]);
        $user->tokens()->whereKeyNot($user->currentAccessToken()->getKey())->delete();

        return $this->successResponse(null, 'Kata sandi diganti. Perangkat lain sudah dikeluarkan.');
    }

    /**
     * Dapatkan data profil user yang sedang login.
     */
    public function me(Request $request): JsonResponse
    {
        return $this->successResponse(
            new UserResource($request->user()),
            'Data profil berhasil diambil.'
        );
    }

    /**
     * Logout pengguna dan hapus token aktif.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return $this->successResponse(null, 'Sesi berhasil diakhiri. Token Anda telah dicabut.');
    }
}

