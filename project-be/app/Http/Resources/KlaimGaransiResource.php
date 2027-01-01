<?php

namespace App\Http\Resources;

use App\Models\KlaimGaransi;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class KlaimGaransiResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'          => $this->id,
            'masalah'     => $this->masalah,
            'jumlah_pcs'  => $this->jumlah_pcs,
            'keterangan'  => $this->keterangan,
            'bukti'       => array_map(
                fn (string $f) => in_array(pathinfo($f, PATHINFO_EXTENSION), ['jpg', 'jpeg', 'png', 'webp'], true) ? 'foto' : 'video',
                $this->foto
            ),
            'status'      => $this->status,
            'lanjutan'    => KlaimGaransi::LANJUTAN[$this->status],
            'tanggapan'   => $this->tanggapan,
            'created_at'  => $this->created_at->toIso8601String(),
            'updated_at'  => $this->updated_at->toIso8601String(),
            'pesanan'     => $this->whenLoaded('pemesanan', fn () => [
                'kode_resi'        => $this->pemesanan->kode_resi,
                'kategori_pakaian' => $this->pemesanan->kategori_pakaian,
                'warna_kain'       => $this->pemesanan->warna_kain,
                'total_pcs'        => $this->pemesanan->total_pcs,
                'pelanggan_id'     => $this->pemesanan->user_id,
                'pelanggan'        => $this->pemesanan->user?->name,
            ]),
        ];
    }
}
