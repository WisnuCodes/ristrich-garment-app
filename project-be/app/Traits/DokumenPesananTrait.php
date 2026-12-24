<?php

namespace App\Traits;

use App\Models\Pemesanan;
use Dompdf\Dompdf;
use Illuminate\Http\Response;
use Illuminate\Support\Number;

trait DokumenPesananTrait
{
    /**
     * Buat invoice atau kuitansi PDF. Jenis yang belum tersedia dijawab 404.
     */
    protected function unduhDokumen(?Pemesanan $pesanan, string $jenis): Response
    {
        $nomor = $pesanan?->dokumen()[$jenis] ?? null;
        abort_if(!$nomor, 404, 'Dokumen ini belum tersedia.');

        $data = ['pesanan' => $pesanan, 'nomor' => $nomor, 'tagihan' => $pesanan->tagihan()];
        if ($jenis === 'invoice') {
            $pdf = $this->pdf(view('dokumen.invoice', $data)->render(), 'portrait', 'A4');
        } else {
            $dp = $pesanan->dp_tanggal ? $pesanan->dp_nominal : 0;
            $nominal = $jenis === 'kuitansi-dp' ? $dp : $pesanan->harga_final - $dp;
            $pdf = $this->pdf(view('dokumen.kuitansi', $data + [
                'nominal'   => $nominal,
                'terbilang' => ucfirst(Number::spell($nominal, 'id')) . ' rupiah',
                'tanggal'   => $jenis === 'kuitansi-dp' ? $pesanan->dp_tanggal : $pesanan->lunas_tanggal,
                'untuk'     => match (true) {
                    $jenis === 'kuitansi-dp' => 'Uang muka (DP)',
                    $dp > 0                  => 'Pelunasan',
                    default                  => 'Pembayaran penuh',
                },
            ])->render(), 'landscape', 'A5');
        }

        return response($pdf, 200, [
            'Content-Type'        => 'application/pdf',
            'Content-Disposition' => "attachment; filename=\"{$nomor}.pdf\"",
        ]);
    }

    private function pdf(string $html, string $arah, string $kertas): string
    {
        $dompdf = new Dompdf([
            'chroot'                  => resource_path('fonts'),
            'fontDir'                 => storage_path('framework/fonts'),
            'fontCache'               => storage_path('framework/fonts'),
            // Dompdf mengalikan line-height dengan tinggi huruf Poppins (1,5). Rasio ini menetralkannya.
            'fontHeightRatio'         => 0.67,
            'isFontSubsettingEnabled' => true,
        ]);
        $dompdf->setPaper($kertas, $arah);
        $dompdf->loadHtml($html, 'UTF-8');
        $dompdf->render();

        return $dompdf->output();
    }
}
