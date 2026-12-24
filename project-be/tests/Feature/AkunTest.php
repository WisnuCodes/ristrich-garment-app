<?php

namespace Tests\Feature;

use App\Models\User;
use App\Notifications\AturUlangSandi;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class AkunTest extends TestCase
{
    use RefreshDatabase;

    public function test_forgotten_password_is_reset_once_and_ends_old_sessions(): void
    {
        Notification::fake();
        $user = User::factory()->create(['email' => 'rina@contoh.id', 'role' => 'pelanggan']);
        $user->createToken('lama');

        $asing = $this->postJson('/api/auth/lupa-sandi', ['email' => 'tidakada@contoh.id'])->assertOk()->json();
        Notification::assertNothingSent();
        $this->assertSame($asing, $this->postJson('/api/auth/lupa-sandi', ['email' => 'rina@contoh.id'])->assertOk()->json());

        $token = null;
        Notification::assertSentTo($user, AturUlangSandi::class, function ($n) use (&$token, $user) {
            $token = $n->token;
            $isi = $n->toMail($user)->render();

            return str_contains($isi, '/atur-sandi?token=' . $token) && str_contains($isi, 'rina%40contoh.id');
        });

        $baru = ['email' => 'rina@contoh.id', 'token' => $token, 'password' => 'sandibaru1', 'password_confirmation' => 'sandibaru1'];
        $this->postJson('/api/auth/atur-sandi', ['token' => 'salah'] + $baru)->assertUnprocessable();
        $this->postJson('/api/auth/atur-sandi', ['password' => 'pendek', 'password_confirmation' => 'pendek'] + $baru)->assertJsonValidationErrors('password');
        $this->postJson('/api/auth/atur-sandi', $baru)->assertOk();
        $this->assertSame(0, $user->tokens()->count());
        $this->postJson('/api/auth/atur-sandi', $baru)->assertUnprocessable();
        $this->postJson('/api/auth/login', ['email' => 'rina@contoh.id', 'password' => 'sandibaru1'])->assertOk();
    }

    public function test_profile_update_asks_for_password_only_when_email_changes(): void
    {
        User::factory()->create(['email' => 'dipakai@contoh.id']);
        $user = User::factory()->create(['email' => 'rina@contoh.id', 'role' => 'pelanggan', 'password' => 'sandilama1']);
        $profil = ['name' => 'Rina Baru', 'email' => 'rina@contoh.id', 'phone_number' => '081200001111'];
        $this->putJson('/api/auth/profil', $profil)->assertUnauthorized();
        $this->withToken($user->createToken('ini')->plainTextToken);

        $this->putJson('/api/auth/profil', ['role' => 'admin'] + $profil)->assertOk()
            ->assertJsonPath('data.name', 'Rina Baru')->assertJsonPath('data.role', 'pelanggan');
        $this->putJson('/api/auth/profil', ['email' => 'baru@contoh.id'] + $profil)->assertJsonValidationErrors('current_password');
        $this->putJson('/api/auth/profil', ['email' => 'dipakai@contoh.id', 'current_password' => 'sandilama1'] + $profil)->assertJsonValidationErrors('email');
        $this->putJson('/api/auth/profil', ['email' => 'baru@contoh.id', 'current_password' => 'sandilama1'] + $profil)->assertOk()
            ->assertJsonPath('data.email', 'baru@contoh.id');
    }

    public function test_changing_password_keeps_this_device_and_signs_out_others(): void
    {
        $user = User::factory()->create(['password' => 'sandilama1']);
        $user->createToken('lain');
        $this->withToken($user->createToken('ini')->plainTextToken);
        $sandi = ['current_password' => 'sandilama1', 'password' => 'sandibaru1', 'password_confirmation' => 'sandibaru1'];

        $this->putJson('/api/auth/sandi', ['current_password' => 'keliru'] + $sandi)->assertJsonValidationErrors('current_password');
        $this->putJson('/api/auth/sandi', $sandi)->assertOk();
        $this->assertTrue(Hash::check('sandibaru1', $user->fresh()->password));
        $this->assertSame(['ini'], $user->tokens()->pluck('name')->all());
    }
}
