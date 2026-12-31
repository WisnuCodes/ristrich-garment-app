<?php

namespace App\Http\Requests\Pesanan;

use App\Models\Layanan;
use App\Models\StokBahan;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StorePesananRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        // Decode rincian_ukuran if sent as JSON string in multipart/form-data
        if (is_string($this->rincian_ukuran)) {
            $decoded = json_decode($this->rincian_ukuran, true);
            if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                $this->merge(['rincian_ukuran' => $decoded]);
            }
        }

        if (is_string($this->detail_produksi)) {
            $decoded = json_decode($this->detail_produksi, true);
            $this->merge(['detail_produksi' => is_array($decoded) ? $decoded : null]);
        }
    }

    public function rules(): array
    {
        return [
            'kategori_pakaian' => ['required', 'string', 'max:100'],
            'jenis_bahan'      => ['required', 'string', 'max:100'],
            'warna_kain'       => ['required', 'string', 'max:150'],
            'rincian_ukuran' => ['required', 'array:' . implode(',', StokBahan::SIZES)],
            'rincian_ukuran.*' => ['nullable', 'integer', 'min:0', 'max:10000000'],
            // Mengubah pesanan atau memesan ulang boleh memakai desain yang sudah tersimpan.
            'desain_dari'      => ['nullable', 'integer'],
            'file_desain'      => [Rule::requiredIf(!$this->route('id') && !$this->filled('desain_dari')), 'file', 'max:10240', 'mimes:jpg,jpeg,png,pdf,zip'],
            'catatan_pesanan'  => ['nullable', 'string', 'max:2000'],
            'metode_pengiriman' => ['required', 'in:ambil,kirim'],
            'nama_penerima'     => ['exclude_unless:metode_pengiriman,kirim', 'required', 'string', 'max:100'],
            'telepon_penerima'  => ['exclude_unless:metode_pengiriman,kirim', 'required', 'regex:/^\+?[0-9][0-9 \-]{7,18}$/'],
            'alamat_pengiriman' => ['exclude_unless:metode_pengiriman,kirim', 'required', 'string', 'min:15', 'max:500'],
            'detail_produksi'  => ['nullable', 'array'],
            'detail_produksi.warna_utama.name'     => ['nullable', 'string', 'max:40'],
            'detail_produksi.warna_utama.hex'      => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'detail_produksi.warna_kombinasi.name' => ['nullable', 'string', 'max:40'],
            'detail_produksi.warna_kombinasi.hex'  => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'detail_produksi.bordir'        => ['nullable', 'array', 'max:10'],
            'detail_produksi.bordir.*'      => ['string', 'max:50'],
            'detail_produksi.jumlah_emblem' => ['nullable', 'integer', 'min:0', 'max:6'],
            'detail_produksi.sablon'        => ['nullable', 'array'],
            'detail_produksi.sablon.jenis'  => ['nullable', 'string', 'max:50'],
            'detail_produksi.sablon.posisi'   => ['nullable', 'array', 'max:5'],
            'detail_produksi.sablon.posisi.*' => ['string', 'max:30'],
            'detail_produksi.tambahan'      => ['nullable', 'array', 'max:10'],
            'detail_produksi.tambahan.*'    => ['string', 'max:50'],
            'estimasi_harga_satuan' => ['nullable', 'integer', 'min:0', 'max:100000000'],
            'estimasi_total'        => ['nullable', 'integer', 'min:0'],
        ];
    }

    public function quantities(): array
    {
        $sizes = [];
        foreach (StokBahan::SIZES as $size) {
            $sizes[$size] = (int) $this->input("rincian_ukuran.$size", 0);
        }
        return $sizes;
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            if ($validator->errors()->any()) {
                return;
            }
            $total = array_sum($this->quantities());
            if ($total < 1) {
                $validator->errors()->add('rincian_ukuran', 'Isi jumlah minimal pada satu ukuran.');
                return;
            }
            $minimal = Layanan::where('nama_layanan', $this->kategori_pakaian)->value('minimal_order');
            if ($minimal && $total < $minimal) {
                $validator->errors()->add('rincian_ukuran', "Minimal order {$this->kategori_pakaian} {$minimal} pcs per desain.");
            }
        });
    }

    public function messages(): array
    {
        return [
            'kategori_pakaian.required' => 'Kategori pakaian wajib dipilih.',
            'jenis_bahan.required'      => 'Jenis bahan kain wajib dipilih atau diisi.',
            'warna_kain.required'       => 'Warna kain wajib diisi.',
            'rincian_ukuran.required'   => 'Rincian ukuran pakaian wajib diisi.',
            'rincian_ukuran.array'      => 'Format rincian ukuran tidak valid.',
            'metode_pengiriman.*'         => 'Pilih ambil di workshop atau dikirim.',
            'nama_penerima.*'             => 'Isi nama penerima, maksimal 100 karakter.',
            'telepon_penerima.*'          => 'Isi nomor telepon penerima yang benar.',
            'alamat_pengiriman.*'         => 'Isi alamat lengkap penerima, 15 sampai 500 karakter.',
            'file_desain.required'      => 'File sketsa/mockup desain wajib diunggah.',
            'file_desain.file'          => 'File desain harus berupa berkas dokumen yang valid.',
            'file_desain.max'           => 'Ukuran file desain maksimal adalah 10 MB.',
            'file_desain.mimes'         => 'Format file desain harus berupa JPG, PNG, PDF, atau ZIP.',
            'catatan_pesanan.max'       => 'Catatan pesanan maksimal 2000 karakter.',
        ];
    }
}

