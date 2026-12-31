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

    public function test_peta_situs_berisi_halaman_tetap_dan_portofolio(): void
    {
        config(['workshop.url_situs' => 'https://situs.test']);
        $item = Portofolio::create([
            'judul' => 'Uji', 'kategori' => 'Kaos', 'jumlah_produksi' => 30, 'deskripsi_singkat' => 'Uji.', 'gambar' => 'a.jpg',
        ]);

        $respons = $this->get('/sitemap.xml')->assertOk();
        $this->assertStringContainsString('application/xml', $respons->headers->get('Content-Type'));
        $alamat = array_map('strval', simplexml_load_string($respons->getContent())->xpath('//*[local-name()="loc"]'));
        $this->assertContains('https://situs.test/', $alamat);
        $this->assertContains("https://situs.test/portofolio/{$item->id}", $alamat);
        $this->assertEmpty(preg_grep('/admin|akun|riwayat/', $alamat));
    }
}
