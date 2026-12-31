<?php

/*
| Harga awal produk bawaan, dipakai migrasi dan seeder. Setelah itu admin
| mengubahnya lewat formulir produk, jadi berkas ini tidak dibaca aplikasi.
| Format: nama produk => [harga dasar, [nama bahan => selisih], [id tambahan]].
*/

return [
    'Kemeja PDH & PDL Instansi' => [95000, [
        'American Drill 1919' => 0, 'Nagata Drill Japan' => 10000, 'Taipan Tropical' => 5000, 'Castillo Drill' => 3000,
    ], ['lengan_panjang', 'scotchlite', 'saku_tambahan', 'kancing_logo']],
    'Kaos Oblong & Sablon Distro' => [48000, [
        'Cotton Combed 30s Reaktif' => 0, 'Cotton Combed 24s' => 3000, 'Cotton Bamboo 30s' => 12000, 'Supima Cotton' => 20000,
    ], ['lengan_panjang']],
    'Polo Shirt Bordir Komputer' => [68000, [
        'Lacoste Pique CVC 24s' => 0, 'Lacoste Katun 100%' => 8000, 'Katun Honeycomb Pique' => 4000,
    ], ['lengan_panjang', 'kancing_logo']],
    'Jaket Bomber, Parka & Hoodie' => [125000, [
        'Cotton Fleece Tebal 300gsm' => 0, 'Taslan Waterproof Balon' => 10000, 'Baby Terry Premium' => 5000,
    ], ['furing', 'scotchlite', 'saku_tambahan']],
    'Rompi Safety Lapangan & Wearpack' => [110000, [
        'Ribstop Tornado' => 0, 'Drill Heavy Weight' => 5000, 'Parasut Ripstop Furing Mesh' => 8000,
    ], ['furing', 'scotchlite', 'saku_tambahan']],
    'Jersey Printing Sublimasi Custom' => [65000, [
        'Dryfit Milano' => 0, 'Dryfit Brazil' => 0, 'Serena Premium' => 6000, 'Waffle Hexagon' => 8000,
    ], ['lengan_panjang']],
];
