<?php

namespace App\Http\Requests\Pesanan;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAdministrasiRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $hariIni = 'before_or_equal:' . now('Asia/Jakarta')->toDateString();

        return [
            'harga_final'          => ['present', 'nullable', 'required_with:dp_tanggal,lunas_tanggal', 'integer', 'min:1', 'max:1000000000000'],
            'dp_tanggal'           => ['present', 'nullable', 'date_format:Y-m-d', 'after:2000-01-01', $hariIni],
            'lunas_tanggal'        => ['present', 'nullable', 'date_format:Y-m-d', 'after:2000-01-01', $hariIni],
            'ekspedisi'            => ['present', 'nullable', 'required_with:nomor_resi_ekspedisi,dikirim_tanggal', 'string', 'max:50'],
            'nomor_resi_ekspedisi' => ['present', 'nullable', 'string', 'max:60'],
            'dikirim_tanggal'      => ['present', 'nullable', 'required_with:ekspedisi', 'date_format:Y-m-d', 'after:2000-01-01', $hariIni],
            'diterima_tanggal'     => ['present', 'nullable', 'date_format:Y-m-d', 'after:2000-01-01', $hariIni],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            if ($validator->errors()->isEmpty() && $this->dp_tanggal && $this->lunas_tanggal
                && $this->lunas_tanggal < $this->dp_tanggal) {
                $validator->errors()->add('lunas_tanggal', 'Tanggal lunas tidak boleh sebelum tanggal DP.');
            }
            if ($validator->errors()->isEmpty() && $this->diterima_tanggal && $this->dikirim_tanggal
                && $this->diterima_tanggal < $this->dikirim_tanggal) {
                $validator->errors()->add('diterima_tanggal', 'Tanggal diterima tidak boleh sebelum tanggal kirim.');
            }
        });
    }

    public function messages(): array
    {
        return [
            'harga_final.required_with'     => 'Isi harga final sebelum mencatat pembayaran.',
            'harga_final.*'                 => 'Harga final harus berupa angka rupiah lebih dari 0.',
            'dp_tanggal.*'                  => 'Tanggal DP tidak valid atau melewati hari ini.',
            'lunas_tanggal.*'               => 'Tanggal lunas tidak valid atau melewati hari ini.',
            'ekspedisi.required_with'       => 'Isi nama ekspedisi.',
            'dikirim_tanggal.required_with' => 'Isi tanggal kirim.',
            'diterima_tanggal.*'            => 'Tanggal diterima tidak valid atau melewati hari ini.',
            'dikirim_tanggal.*'             => 'Tanggal kirim tidak valid atau melewati hari ini.',
        ];
    }
}
