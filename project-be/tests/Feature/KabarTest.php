<?php

namespace Tests\Feature;

use App\Events\KabarPribadi;
use App\Models\User;
use App\Notifications\Lonceng;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class KabarTest extends TestCase
{
    use RefreshDatabase;

    public function test_new_order_rings_every_admin_but_not_the_customer(): void
    {
        Storage::fake('local');
        Event::fake([KabarPribadi::class]);
        $admin = User::factory()->count(2)->create(['role' => 'admin']);
        $pelanggan = User::factory()->create(['role' => 'pelanggan', 'name' => 'Rina']);

        $resi = $this->actingAs($pelanggan, 'sanctum')->postJson('/api/pemesanan', [
            'kategori_pakaian' => 'Kemeja uji', 'jenis_bahan' => 'Kain uji', 'warna_kain' => 'Navy',
            'rincian_ukuran' => ['S' => 24], 'metode_pengiriman' => 'ambil',
            'file_desain' => UploadedFile::fake()->create('desain.pdf', 10, 'application/pdf'),
        ])->assertCreated()->json('data.kode_resi');

        $this->getJson('/api/kabar')->assertOk()->assertJsonPath('data.belum_dibaca', 0);
        $this->assertCount(2, Event::dispatched(KabarPribadi::class, fn ($e) => $e->jenis === 'lonceng'));
        $this->actingAs($admin[1], 'sanctum')->getJson('/api/kabar')
            ->assertJsonPath('data.belum_dibaca', 1)
            ->assertJsonPath('data.notifikasi.0.judul', "Pesanan baru {$resi}")
            ->assertJsonPath('data.notifikasi.0.tautan', "/admin/pesanan?cari={$resi}");
    }

    public function test_reading_only_touches_own_notifications(): void
    {
        [$a, $b] = User::factory()->count(2)->create();
        foreach ([$a, $a, $b] as $u) {
            $u->notify(new Lonceng('Judul', 'Isi', '/akun'));
        }

        $this->getJson('/api/kabar')->assertUnauthorized();
        $this->actingAs($a, 'sanctum');
        $this->postJson('/api/kabar/dibaca', ['id' => $b->notifications()->first()->id])->assertJsonPath('data.belum_dibaca', 2);
        $this->postJson('/api/kabar/dibaca', ['id' => $a->notifications()->first()->id])->assertJsonPath('data.belum_dibaca', 1);
        $this->postJson('/api/kabar/dibaca')->assertJsonPath('data.belum_dibaca', 0);
        $this->assertSame(1, $b->unreadNotifications()->count());
    }

    public function test_private_channel_is_only_for_its_owner(): void
    {
        config(['broadcasting.default' => 'reverb', 'broadcasting.connections.reverb.key' => 'k', 'broadcasting.connections.reverb.secret' => 's', 'broadcasting.connections.reverb.app_id' => '1']);
        require base_path('routes/channels.php');
        [$a, $b] = User::factory()->count(2)->create();
        $kanal = fn (User $u) => ['socket_id' => '1.1', 'channel_name' => "private-pengguna.{$u->id}"];

        $this->postJson('/api/broadcasting/auth', $kanal($a))->assertUnauthorized();
        $this->actingAs($a, 'sanctum');
        $this->postJson('/api/broadcasting/auth', $kanal($a))->assertOk()->assertJsonStructure(['auth']);
        $this->postJson('/api/broadcasting/auth', $kanal($b))->assertForbidden();
    }
}
