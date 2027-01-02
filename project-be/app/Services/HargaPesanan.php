<?php

namespace App\Services;

use App\Models\Layanan;

/**
 * Harga yang ditagihkan. Hitungannya harus sama dengan hitungEstimasi() di
 * project-fe/src/constants/orderOptions.js, karena angka dari browser tidak dipercaya.
 */
class HargaPesanan
{
    public const BORDIR = ['Dada kiri' => 6000, 'Dada kanan' => 6000, 'Lengan kiri' => 5000, 'Lengan kanan' => 5000, 'Punggung (besar)' => 15000];

    public const EMBLEM = 7500;

    public const SABLON = ['Plastisol 1–2 warna' => 8000, 'Full color (DTF)' => 15000];

    public const POSISI_SABLON = ['Depan', 'Belakang', 'Lengan'];

    /** Urutannya mengikuti Layanan::TAMBAHAN. */
    public const TAMBAHAN = [
        'Lengan panjang' => 10000, 'Furing / lapisan dalam' => 20000, 'Scotchlite reflektor' => 15000,
        'Saku tambahan' => 5000, 'Kancing custom berlogo' => 6000,
    ];

    public const POTONGAN = [200 => 0.88, 100 => 0.92, 50 => 0.96];

    /**
     * Harga per pcs, atau null kalau ada pilihan di luar daftar tarif sehingga admin yang menetapkannya.
     */
    public static function satuan(string $kategori, string $bahan, ?array $detail, int $pcs): ?int
    {
        $layanan = Layanan::where('nama_layanan', $kategori)->first();
        $kain = collect($layanan?->bahan)->firstWhere('nama', $bahan);
        if (!$layanan?->harga_dasar || !$kain) {
            return null;
        }

        $faktor = collect(self::POTONGAN)->first(fn ($f, $minimal) => $pcs >= $minimal) ?? 1;
        $harga = (int) round(($layanan->harga_dasar + max(0, (int) ($kain['selisih'] ?? 0))) * $faktor);

        $id = array_combine(array_keys(self::TAMBAHAN), Layanan::TAMBAHAN);
        $tarifTambahan = array_filter(self::TAMBAHAN, fn ($label) => in_array($id[$label], $layanan->tambahan ?? [], true), ARRAY_FILTER_USE_KEY);

        foreach ([[self::BORDIR, $detail['bordir'] ?? []], [$tarifTambahan, $detail['tambahan'] ?? []]] as [$tarif, $pilihan]) {
            foreach (array_unique($pilihan ?? []) as $label) {
                if (!isset($tarif[$label])) {
                    return null;
                }
                $harga += $tarif[$label];
            }
        }

        $harga += self::EMBLEM * (int) ($detail['jumlah_emblem'] ?? 0);

        if ($sablon = $detail['sablon'] ?? null) {
            $posisi = array_unique($sablon['posisi'] ?? []);
            if (!isset(self::SABLON[$sablon['jenis'] ?? '']) || array_diff($posisi, self::POSISI_SABLON)) {
                return null;
            }
            $harga += self::SABLON[$sablon['jenis']] * count($posisi);
        }

        return $harga;
    }
}
