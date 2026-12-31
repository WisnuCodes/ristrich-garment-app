<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AlamatTest extends TestCase
{
    use RefreshDatabase;

    private function isian(string $label, array $ganti = []): array
    {
        return ['label' => $label, 'nama_penerima' => 'Rina', 'telepon' => '081234567890', 'alamat' => 'Jalan Melati Nomor 5, Cimahi', ...$ganti];
    }

    public function test_selalu_ada_tepat_satu_alamat_utama(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'pelanggan']), 'sanctum');
        $this->postJson('/api/alamat', $this->isian('Rumah'))->assertOk()->assertJsonPath('data.0.utama', true);
        $data = $this->postJson('/api/alamat', $this->isian('Kantor', ['utama' => true]))->assertOk()->json('data');
        $this->assertSame([['Kantor', true], ['Rumah', false]], array_map(fn ($a) => [$a['label'], $a['utama']], $data));

        $this->putJson("/api/alamat/{$data[0]['id']}", $this->isian('Gudang', ['utama' => false]))->assertOk()
            ->assertJsonPath('data.0.label', 'Rumah')->assertJsonPath('data.0.utama', true);
        $this->deleteJson("/api/alamat/{$data[1]['id']}")->assertOk()
            ->assertJsonCount(1, 'data')->assertJsonPath('data.0.label', 'Gudang')->assertJsonPath('data.0.utama', true);
    }

    public function test_alamat_orang_lain_tertutup_dan_jumlahnya_dibatasi(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'pelanggan']), 'sanctum');
        $id = $this->postJson('/api/alamat', $this->isian('Rumah'))->json('data.0.id');
        $this->postJson('/api/alamat', $this->isian('', ['telepon' => 'abc', 'alamat' => 'pendek']))
            ->assertStatus(422)->assertJsonValidationErrors(['label', 'telepon', 'alamat']);
        foreach (range(2, 10) as $n) {
            $this->postJson('/api/alamat', $this->isian("Alamat {$n}"))->assertOk();
        }
        $this->postJson('/api/alamat', $this->isian('Ke-11'))->assertStatus(422);

        $this->actingAs(User::factory()->create(['role' => 'pelanggan']), 'sanctum');
        $this->getJson('/api/alamat')->assertOk()->assertJsonCount(0, 'data');
        $this->putJson("/api/alamat/{$id}", $this->isian('Curi'))->assertNotFound();
        $this->deleteJson("/api/alamat/{$id}")->assertNotFound();
    }
}
