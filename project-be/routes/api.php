<?php

use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\KalenderController;
use App\Http\Controllers\Api\Admin\KontenController;
use App\Http\Controllers\Api\Admin\LaporanController;
use App\Http\Controllers\Api\Admin\PelangganController;
use App\Http\Controllers\Api\Admin\PesananMasukController;
use App\Http\Controllers\Api\AlamatController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ChatController;
use App\Http\Controllers\Api\GaransiController;
use App\Http\Controllers\Api\KabarController;
use App\Http\Controllers\Api\StokBahanController;
use App\Http\Controllers\Api\LayananController;
use App\Http\Controllers\Api\PembayaranController;
use App\Http\Controllers\Api\PemesananController;
use App\Http\Controllers\Api\PortofolioController;
use App\Http\Controllers\Api\TrackingController;
use App\Http\Controllers\Api\UlasanController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes - CV Ristrich Garment
| Hardened with Rate Limiting & Strict Role-Based Middleware
|--------------------------------------------------------------------------
*/

// ========================================================
// 1. RUTE PUBLIK (OTENTIKASI & KATALOG INFORMASI)
// ========================================================

// Rate limiting ketat untuk mencegah serangan brute force pada login & registrasi (maks 10 percobaan/menit)
// Awalan 'masuk' memisahkan hitungannya, jadi membuka halaman publik tidak menghabiskan jatah login.
Route::prefix('auth')->middleware('throttle:10,1,masuk')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/lupa-sandi', [AuthController::class, 'lupaSandi']);
    Route::post('/atur-sandi', [AuthController::class, 'aturSandi']);
});

// Katalog Layanan & Portofolio (Bisa diakses umum tanpa login, limit 120 req/menit)
Route::middleware('throttle:120,1')->group(function () {
    Route::get('/layanan', [LayananController::class, 'index']);
    Route::get('/layanan/{id}', [LayananController::class, 'show']);
    Route::get('/portofolio', [PortofolioController::class, 'index']);
    Route::get('/portofolio/{id}', [PortofolioController::class, 'show']);
    Route::get('/ulasan', [UlasanController::class, 'index']);

    // Pelacakan Resi Publik (Limit 60 req/menit untuk mencegah scraper resi otomatis)
    Route::get('/tracking/{kode_resi}', [TrackingController::class, 'track'])->middleware('throttle:60,1');
});

Route::post('/midtrans/notifikasi', [PembayaranController::class, 'notifikasi'])->middleware('throttle:120,1,midtrans');

// ========================================================
// 2. RUTE TEROTENTIKASI (SEMUA ROLE)
// ========================================================
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/stok-bahan', [StokBahanController::class, 'index']);
    Route::prefix('auth')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::put('/profil', [AuthController::class, 'ubahProfil'])->middleware('throttle:10,1,akun');
        Route::put('/sandi', [AuthController::class, 'ubahSandi'])->middleware('throttle:10,1,akun');
        Route::post('/logout', [AuthController::class, 'logout']);
    });

    // Awalan 'kabar' memisahkan hitungannya, jadi lonceng tidak menghabiskan jatah rute lain.
    Route::middleware('throttle:120,1,kabar')->prefix('kabar')->group(function () {
        Route::get('/', [KabarController::class, 'index']);
        Route::post('/dibaca', [KabarController::class, 'dibaca']);
    });

    Route::get('/garansi/{id}/foto/{urutan}', [GaransiController::class, 'foto'])
        ->whereNumber(['id', 'urutan'])->middleware('throttle:180,1,foto');

    Route::middleware('throttle:180,1,chat')->group(function () {
        Route::get('/chat/foto/{id}', [ChatController::class, 'foto'])->whereNumber('id');
        Route::get('/admin/chat', [ChatController::class, 'daftar'])->middleware('role:admin');

        foreach (['pelanggan' => '/chat', 'admin' => '/admin/chat/{pelanggan}'] as $peran => $alamat) {
            Route::middleware("role:{$peran}")->prefix($alamat)->whereNumber('pelanggan')->group(function () {
                Route::get('/', [ChatController::class, 'index']);
                Route::post('/', [ChatController::class, 'store'])->middleware('throttle:30,1,kirim-chat');
                Route::post('/dibaca', [ChatController::class, 'dibaca']);
            });
        }
    });
});

// ========================================================
// 3. RUTE PELANGGAN (ROLE: PELANGGAN)
// ========================================================
Route::middleware(['auth:sanctum', 'role:pelanggan', 'throttle:60,1'])->prefix('pemesanan')->group(function () {
    Route::get('/', [PemesananController::class, 'index']);
    Route::post('/', [PemesananController::class, 'store']);
    Route::get('/{id}', [PemesananController::class, 'show']);
    Route::post('/{id}', [PemesananController::class, 'update'])->whereNumber('id');
    Route::post('/{id}/batal', [PemesananController::class, 'batal'])->whereNumber('id');
    Route::post('/{id}/bayar', [PembayaranController::class, 'store'])->whereNumber('id');
    Route::post('/{id}/bayar/cek', [PembayaranController::class, 'cek'])->whereNumber('id');
    Route::get('/{id}/desain', [PemesananController::class, 'desain']);
    Route::get('/{id}/dokumen/{jenis}', [PemesananController::class, 'dokumen']);
    Route::post('/{id}/garansi', [GaransiController::class, 'store'])->whereNumber('id');
    Route::post('/{id}/ulasan', [UlasanController::class, 'store'])->whereNumber('id');
});

Route::middleware(['auth:sanctum', 'role:pelanggan', 'throttle:60,1,alamat'])
    ->apiResource('alamat', AlamatController::class)->only(['index', 'store', 'update', 'destroy'])
    ->parameters(['alamat' => 'id']);

// ========================================================
// 4. RUTE ADMINISTRATOR (ROLE: ADMIN)
// ========================================================
Route::middleware(['auth:sanctum', 'role:admin', 'throttle:120,1'])->prefix('admin')->group(function () {
    Route::patch('/stok-bahan/{id}', [StokBahanController::class, 'update']);
    Route::get('/stok-bahan/{id}/riwayat', [StokBahanController::class, 'riwayat'])->whereNumber('id');

    // Ringkasan Statistik
    Route::get('/dashboard', [DashboardController::class, 'index']);

    Route::get('/laporan', [LaporanController::class, 'index']);
    Route::get('/kalender', [KalenderController::class, 'index']);

    // Manajemen Pesanan Masuk
    Route::get('/pesanan', [PesananMasukController::class, 'index']);
    Route::get('/pesanan/{id}', [PesananMasukController::class, 'show']);
    Route::patch('/pesanan/{id}/status', [PesananMasukController::class, 'updateStatus']);
    Route::patch('/pesanan/{id}/pembayaran', [PesananMasukController::class, 'updatePembayaran']);
    Route::patch('/pesanan/{id}/pengiriman', [PesananMasukController::class, 'updatePengiriman']);
    Route::delete('/pesanan/{id}', [PesananMasukController::class, 'destroy']);
    Route::get('/pesanan/{id}/download-desain', [PesananMasukController::class, 'downloadMockup']);
    Route::get('/pesanan/{id}/dokumen/{jenis}', [PesananMasukController::class, 'dokumen']);

    // Manajemen Data Pelanggan
    Route::get('/garansi', [GaransiController::class, 'index']);
    Route::get('/garansi/{id}', [GaransiController::class, 'show'])->whereNumber('id');
    Route::patch('/garansi/{id}', [GaransiController::class, 'update'])->whereNumber('id');
    Route::get('/ulasan', [UlasanController::class, 'daftarAdmin'])->name('admin.ulasan.index');
    Route::patch('/ulasan/{id}', [UlasanController::class, 'update'])->whereNumber('id')->name('admin.ulasan.update');
    Route::get('/pelanggan', [PelangganController::class, 'index']);
    Route::post('/pelanggan', [PelangganController::class, 'store']);
    Route::get('/pelanggan/{id}', [PelangganController::class, 'show']);
    Route::put('/pelanggan/{id}', [PelangganController::class, 'update']);
    Route::delete('/pelanggan/{id}', [PelangganController::class, 'destroy']);

    // Manajemen Konten (Portofolio & Layanan)
    Route::post('/portofolio', [KontenController::class, 'storePortofolio']);
    Route::post('/portofolio/{id}', [KontenController::class, 'updatePortofolio']);
    Route::put('/portofolio/{id}', [KontenController::class, 'updatePortofolio']);
    Route::delete('/portofolio/{id}', [KontenController::class, 'destroyPortofolio']);

    Route::post('/layanan', [KontenController::class, 'storeLayanan']);
    Route::post('/layanan/{id}', [KontenController::class, 'updateLayanan']);
    Route::put('/layanan/{id}', [KontenController::class, 'updateLayanan']);
    Route::delete('/layanan/{id}', [KontenController::class, 'destroyLayanan']);
});
