<?php

namespace Tests\Feature;

use App\Events\KabarPribadi;
use App\Models\PesanChat;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ChatTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;

    private User $rina;

    private User $budi;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->admin = User::factory()->create(['role' => 'admin']);
        $this->rina = User::factory()->create(['role' => 'pelanggan', 'name' => 'Rina']);
        $this->budi = User::factory()->create(['role' => 'pelanggan', 'name' => 'Budi']);
    }

    private function sebagai(User $user): static
    {
        return $this->actingAs($user, 'sanctum');
    }

    public function test_messages_go_both_ways_with_unread_counts(): void
    {
        Event::fake([KabarPribadi::class]);
        $this->sebagai($this->rina)->postJson('/api/chat', ['isi' => '  '])->assertJsonValidationErrors('isi');
        $id = $this->postJson('/api/chat', ['isi' => 'Halo <b>admin</b>'])->assertCreated()
            ->assertJsonPath('data.saya', true)->json('data.id');
        Event::assertDispatched(KabarPribadi::class, fn ($e) => $e->penerima === [$this->rina->id, $this->admin->id]
            && $e->broadcastWith() === ['jenis' => 'chat', 'pelanggan_id' => $this->rina->id]);

        $this->sebagai($this->admin)->getJson('/api/kabar')->assertJsonPath('data.chat_belum_dibaca', 1);
        $this->getJson('/api/admin/chat')->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.nama', 'Rina')->assertJsonPath('data.0.belum_dibaca', 1);
        $this->postJson("/api/admin/chat/{$this->rina->id}/dibaca", ['sampai' => $id])->assertOk();
        $balasan = $this->postJson("/api/admin/chat/{$this->rina->id}", ['isi' => 'Siap'])->assertCreated()->json('data.id');

        $this->sebagai($this->rina)->getJson('/api/chat')
            ->assertJsonPath('data.pesan.0.isi', 'Halo <b>admin</b>')
            ->assertJsonPath('data.pesan.1.saya', false)
            ->assertJsonPath('data.pelanggan.total_pesanan', 0)
            ->assertJsonPath('data.dibaca_sampai', $id);
        $this->getJson("/api/chat?sesudah={$id}")->assertJsonCount(1, 'data.pesan')->assertJsonPath('data.pesan.0.id', $balasan);
        $this->getJson('/api/kabar')->assertJsonPath('data.chat_belum_dibaca', 1);
        // Pesan sendiri tidak ikut ditandai dibaca, dan pesan yang lebih baru dari yang dilihat tetap baru.
        $this->postJson('/api/chat/dibaca', ['sampai' => $id])->assertOk();
        $this->getJson('/api/kabar')->assertJsonPath('data.chat_belum_dibaca', 1);
        $this->postJson('/api/chat/dibaca', ['sampai' => $balasan])->assertOk();
        $this->getJson('/api/kabar')->assertJsonPath('data.chat_belum_dibaca', 0);
    }

    public function test_customers_cannot_reach_other_conversations(): void
    {
        $this->sebagai($this->rina);
        $id = $this->post('/api/chat', ['foto' => UploadedFile::fake()->image('cacat.jpg')])->assertCreated()->json('data.id');
        $this->get("/api/chat/foto/{$id}")->assertOk();
        $this->postJson('/api/chat', ['foto' => UploadedFile::fake()->create('a.svg', 5, 'image/svg+xml')])->assertJsonValidationErrors('foto');

        $this->sebagai($this->budi)->getJson('/api/chat')->assertJsonCount(0, 'data.pesan');
        $this->getJson("/api/chat/foto/{$id}")->assertNotFound();
        $this->getJson('/api/admin/chat')->assertForbidden();
        $this->getJson("/api/admin/chat/{$this->rina->id}")->assertForbidden();
        $this->postJson("/api/admin/chat/{$this->rina->id}", ['isi' => 'x'])->assertForbidden();

        $this->sebagai($this->admin)->get("/api/chat/foto/{$id}")->assertOk();
        $this->getJson("/api/admin/chat/{$this->admin->id}")->assertNotFound();
    }

    public function test_typing_channel_is_for_the_customer_and_admins(): void
    {
        config(['broadcasting.default' => 'reverb', 'broadcasting.connections.reverb.key' => 'k', 'broadcasting.connections.reverb.secret' => 's', 'broadcasting.connections.reverb.app_id' => '1']);
        require base_path('routes/channels.php');
        $kanal = ['socket_id' => '1.1', 'channel_name' => "private-chat.{$this->rina->id}"];

        $this->sebagai($this->rina)->postJson('/api/broadcasting/auth', $kanal)->assertOk();
        $this->sebagai($this->admin)->postJson('/api/broadcasting/auth', $kanal)->assertOk();
        $this->sebagai($this->budi)->postJson('/api/broadcasting/auth', $kanal)->assertForbidden();
    }

    public function test_older_messages_load_in_pages(): void
    {
        foreach (range(1, 35) as $n) {
            $this->rina->chat()->create(['pengirim_id' => $this->rina->id, 'dari_admin' => false, 'isi' => "Pesan {$n}"]);
        }
        $awal = $this->sebagai($this->rina)->getJson('/api/chat')->assertJsonCount(30, 'data.pesan')
            ->assertJsonPath('data.ada_lama', true)->assertJsonPath('data.pesan.29.isi', 'Pesan 35')->json('data.pesan.0.id');
        $this->getJson("/api/chat?sebelum={$awal}")->assertJsonCount(5, 'data.pesan')
            ->assertJsonPath('data.ada_lama', false)->assertJsonPath('data.pesan.0.isi', 'Pesan 1');
    }

    public function test_deleting_a_customer_removes_the_conversation_and_photos(): void
    {
        $this->sebagai($this->rina)->post('/api/chat', ['foto' => UploadedFile::fake()->image('a.jpg')])->assertCreated();
        $foto = PesanChat::value('foto');
        Storage::disk('local')->assertExists($foto);
        $this->sebagai($this->admin)->deleteJson("/api/admin/pelanggan/{$this->rina->id}")->assertOk();
        $this->assertSame(0, PesanChat::count());
        Storage::disk('local')->assertMissing($foto);
    }
}
