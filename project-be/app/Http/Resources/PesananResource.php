<?php

namespace App\Http\Resources;

use App\Models\Pembayaran;
use App\Models\Pemesanan;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PesananResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id'               => $this->id,
            'kode_resi'        => $this->kode_resi,
            'user_id'          => $this->user_id,
            'pelanggan'        => $this->user ? [
                'id'           => $this->user->id,
                'name'         => $this->user->name,
                'email'        => $this->user->email,
                'phone_number' => $this->user->phone_number,
            ] : null,
            'kategori_pakaian' => $this->kategori_pakaian,
            'jenis_bahan'      => $this->jenis_bahan,
            'warna_kain'       => $this->warna_kain,
            'rincian_ukuran'   => $this->rincian_ukuran,
            'detail_produksi'  => $this->detail_produksi,
            'total_pcs'        => $this->total_pcs,
            'estimasi_harga_satuan' => $this->estimasi_harga_satuan,
            'estimasi_total'   => $this->estimasi_total,
            'file_desain'      => $this->file_desain ? basename($this->file_desain) : null,
            'tagihan'          => $this->tagihan(),
            'bayar_online'     => ($pilihan = $this->tagihanOnline()) ? ['pilihan' => $pilihan, 'uji' => !config('services.midtrans.produksi')] : null,
            'pembayaran'       => $this->whenLoaded('pembayaran', fn () => $this->pembayaran->map(fn (Pembayaran $b) => [
                ...$b->only(['id', 'order_id', 'jenis', 'nominal', 'status', 'metode', 'catatan']),
                'kedaluwarsa_at' => $b->kedaluwarsa_at?->toIso8601String(),
                'dibayar_at'     => $b->dibayar_at?->toIso8601String(),
            ])),
            'dokumen'          => (object) $this->dokumen(),
            'metode_pengiriman' => $this->metode_pengiriman,
            'nama_penerima'    => $this->nama_penerima,
            'telepon_penerima' => $this->telepon_penerima,
            'alamat_pengiriman' => $this->alamat_pengiriman,
            'ekspedisi'        => $this->ekspedisi,
            'nomor_resi_ekspedisi' => $this->nomor_resi_ekspedisi,
            'dikirim_tanggal'  => $this->dikirim_tanggal?->toDateString(),
            'diterima_tanggal' => $this->diterima_tanggal?->toDateString(),
            'catatan_pesanan'  => $this->catatan_pesanan,
            'status_pemesanan' => $this->status_pemesanan,
            'status_step'      => $this->status_step,
            'timeline'         => $this->timeline,
            'estimasi_hari'     => $this->layanan?->estimasi_hari,
            'target_selesai'    => $this->target_selesai?->toDateString(),
            'alasan_target'     => $this->alasan_target,
            'usulan_target'    => $this->when(
                in_array($this->status_pemesanan, [Pemesanan::PENDING, 'Dibatalkan'], true),
                fn () => $this->usulanTarget()
            ),
            'target_maju'      => (object) $this->targetMaju(),
            'alasan_batal'     => $this->alasan_batal,
            'dibatalkan_oleh'  => $this->status_pemesanan === 'Dibatalkan' ? ($this->dibatalkan_oleh ?? 'admin') : null,
            'bisa_batal'       => $this->bisaDibatalkanPelanggan(),
            'bisa_ubah'        => $this->bisaDiubahPelanggan(),
            'alasan_tidak_dihapus' => $this->alasanTidakBisaDihapus(),
            'garansi'          => KlaimGaransiResource::collection($this->whenLoaded('klaimGaransi')),
            'bisa_klaim'       => $this->whenLoaded('klaimGaransi', fn () => $this->bisaKlaim()),
            'ulasan'           => $this->whenLoaded('ulasan', fn () => new UlasanResource($this->ulasan)),
            'bisa_ulas'        => $this->sudahDiTangan(),
            'created_at'       => $this->created_at?->toIso8601String(),
            'updated_at'       => $this->updated_at?->toIso8601String(),
        ];
    }
}

