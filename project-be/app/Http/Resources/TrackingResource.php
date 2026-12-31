<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TrackingResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        // Anonymize customer name for public tracking view
        $rawName = $this->user?->name ?? 'Pelanggan CV Ristrich';
        $words = explode(' ', trim($rawName));
        $anonymized = $words[0];
        if (count($words) > 1) {
            $anonymized .= ' ' . substr($words[1], 0, 1) . '***';
        }

        return [
            'kode_resi'           => $this->kode_resi,
            'pelanggan_nama'      => $anonymized,
            'kategori_pakaian'    => $this->kategori_pakaian,
            'jenis_bahan'         => $this->jenis_bahan,
            'warna_kain'          => $this->warna_kain,
            'rincian_ukuran'      => $this->rincian_ukuran,
            'total_pcs'           => $this->total_pcs,
            'status_pemesanan'    => $this->status_pemesanan,
            'status_step'         => $this->status_step,
            'timeline'            => $this->timeline,
            'metode_pengiriman'   => $this->metode_pengiriman,
            'ekspedisi'           => $this->ekspedisi,
            'nomor_resi_ekspedisi' => $this->status_pemesanan === 'Selesai' && $this->dikirim_tanggal ? $this->nomor_resi_ekspedisi : null,
            'dikirim_tanggal'     => $this->dikirim_tanggal?->toDateString(),
            'diterima_tanggal'    => $this->diterima_tanggal?->toDateString(),
            'estimasi_hari'       => $this->layanan?->estimasi_hari,
            'target_selesai'      => $this->target_selesai?->toDateString(),
            'alasan_target'       => $this->alasan_target,
            // Halaman lacak terbuka untuk umum, jadi alasan pribadi pelanggan tidak ditampilkan.
            'alasan_batal'        => $this->dibatalkan_oleh === 'pelanggan' ? 'Dibatalkan oleh pemesan.' : $this->alasan_batal,
            'tanggal_masuk'       => $this->created_at?->toIso8601String(),
            'terakhir_diperbarui' => $this->updated_at?->toIso8601String(),
        ];
    }
}

