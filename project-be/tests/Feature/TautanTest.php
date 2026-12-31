<?php

namespace Tests\Feature;

use App\Models\Portofolio;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TautanTest extends TestCase
{
    use RefreshDatabase;

    public function test_tautan_yang_dibagikan_memuat_judul_dan_foto_lalu_meneruskan(): void
    {
        config(['workshop.url_situs' => 'https://situs.test']);
        $item = Portofolio::create([
            'judul' => 'Polo "Tim" <b>Uji</b>', 'kategori' => 'Polo Shirt', 'jumlah_produksi' => 30,
            'deskripsi_singkat' => 'Polo pique.', 'gambar' => 'https://foto.test/polo.jpg',
        ]);

        $this->get("/bagikan/portofolio/{$item->id}")->assertOk()
            ->assertSee('<meta property="og:title" content="Polo &quot;Tim&quot; &lt;b&gt;Uji&lt;/b&gt;">', false)
            ->assertSee('<meta property="og:image" content="https://foto.test/polo.jpg">', false)
            ->assertSee("https://situs.test/portofolio/{$item->id}");
        $this->get('/bagikan/produk/999')->assertNotFound();
        $this->get('/bagikan/pesanan/1')->assertNotFound();
    }
}
