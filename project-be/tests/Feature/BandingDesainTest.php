<?php

namespace Tests\Feature;

use App\Models\Portofolio;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class BandingDesainTest extends TestCase
{
    use RefreshDatabase;

    public function test_gambar_desain_bisa_dipasang_diganti_dan_dilepas(): void
    {
        Storage::fake('public');
        $this->actingAs(User::factory()->create(['role' => 'admin']), 'sanctum');
        $isian = [
            'judul' => 'Polo uji', 'kategori' => 'Polo Shirt', 'jumlah_produksi' => 30, 'deskripsi_singkat' => 'Uji.',
            'gambar' => UploadedFile::fake()->image('hasil.jpg'),
        ];

        $this->post('/api/admin/portofolio', $isian)->assertCreated()->assertJsonPath('data.foto_desain_url', null);
        $id = $this->post('/api/admin/portofolio', $isian + ['foto_desain' => UploadedFile::fake()->image('desain.png')])
            ->assertCreated()->json('data.id');
        $lama = Portofolio::find($id)->foto_desain;
        Storage::disk('public')->assertExists($lama);
        $this->assertStringEndsWith($lama, $this->getJson("/api/portofolio/{$id}")->json('data.foto_desain_url'));

        $url = "/api/admin/portofolio/{$id}";
        $this->postJson($url, ['foto_desain' => UploadedFile::fake()->create('desain.pdf', 10, 'application/pdf')])
            ->assertJsonValidationErrors('foto_desain');
        $this->postJson($url, ['judul' => 'Polo baru'])->assertOk();
        $this->assertSame($lama, Portofolio::find($id)->foto_desain);

        $this->post($url, ['foto_desain' => UploadedFile::fake()->image('baru.png')])->assertOk();
        $baru = Portofolio::find($id)->foto_desain;
        Storage::disk('public')->assertMissing($lama)->assertExists($baru);

        $this->postJson($url, ['lepas_desain' => true])->assertOk()->assertJsonPath('data.foto_desain_url', null);
        Storage::disk('public')->assertMissing($baru)->assertExists(Portofolio::find($id)->gambar);
    }
}
