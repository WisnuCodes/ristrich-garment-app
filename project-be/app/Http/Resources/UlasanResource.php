<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Bentuk ulasan untuk umum. Kode resi dan nama akun hanya untuk admin.
 */
class UlasanResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id'               => $this->id,
            'nilai'            => $this->nilai,
            'isi'              => $this->isi,
            'nama_tampil'      => $this->nama_tampil,
            'balasan'          => $this->balasan,
            'created_at'       => $this->created_at->toIso8601String(),
            'kategori_pakaian' => $this->whenLoaded('pemesanan', fn () => $this->pemesanan->kategori_pakaian),
            'total_pcs'        => $this->whenLoaded('pemesanan', fn () => $this->pemesanan->total_pcs),
            $this->mergeWhen($request->routeIs('admin.ulasan.*'), fn () => [
                'tampil'       => $this->tampil,
                'kode_resi'    => $this->pemesanan->kode_resi,
                'jenis_bahan'  => $this->pemesanan->jenis_bahan,
                'warna_kain'   => $this->pemesanan->warna_kain,
                'pelanggan'    => $this->pemesanan->user?->name,
                'pelanggan_id' => $this->pemesanan->user_id,
            ]),
        ];
    }
}
