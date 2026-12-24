<?php

namespace App\Http\Requests\Pesanan;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePengirimanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $hariIni = 'before_or_equal:' . now('Asia/Jakarta')->toDateString();

        return [
            'ekspedisi'            => ['present', 'nullable', 'required_with:nomor_resi_ekspedisi,dikirim_tanggal', 'string', 'max:50'],
            'nomor_resi_ekspedisi' => ['present', 'nullable', 'string', 'max:60'],
            'dikirim_tanggal'      => ['present', 'nullable', 'required_with:ekspedisi', 'date_format:Y-m-d', 'after:2000-01-01', $hariIni],
            'diterima_tanggal'     => ['present', 'nullable', 'date_format:Y-m-d', 'after:2000-01-01', $hariIni],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            if ($validator->errors()->isEmpty() && $this->diterima_tanggal && $this->dikirim_tanggal
                && $this->diterima_tanggal < $this->dikirim_tanggal) {
                $validator->errors()->add('diterima_tanggal', 'Tanggal diterima tidak boleh sebelum tanggal kirim.');
            }
        });
    }

    public function messages(): array
    {
        return [
            'ekspedisi.*'                      => 'Pilih ekspedisi.',
            'nomor_resi_ekspedisi.*'           => 'Nomor resi maksimal 60 karakter.',
            'dikirim_tanggal.required_with'    => 'Isi tanggal kirim.',
            'dikirim_tanggal.before_or_equal'  => 'Tanggal kirim belum terjadi. Isi setelah paket diserahkan ke kurir.',
            'dikirim_tanggal.*'                => 'Tanggal kirim tidak valid.',
            'diterima_tanggal.before_or_equal' => 'Tanggal diterima belum terjadi. Isi setelah paket sampai.',
            'diterima_tanggal.*'               => 'Tanggal diterima tidak valid.',
        ];
    }
}
