<?php

namespace App\Http\Requests\Pesanan;

use Illuminate\Foundation\Http\FormRequest;

class UpdatePembayaranRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $hariIni = 'before_or_equal:' . now('Asia/Jakarta')->toDateString();

        return [
            'harga_final'   => ['required', 'integer', 'min:1', 'max:1000000000000'],
            'dp_tanggal'    => ['present', 'nullable', 'date_format:Y-m-d', 'after:2000-01-01', $hariIni],
            'lunas_tanggal' => ['present', 'nullable', 'date_format:Y-m-d', 'after:2000-01-01', $hariIni],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($validator) {
            if ($validator->errors()->isEmpty() && $this->dp_tanggal && $this->lunas_tanggal
                && $this->lunas_tanggal < $this->dp_tanggal) {
                $validator->errors()->add('lunas_tanggal', 'Tanggal pelunasan tidak boleh sebelum tanggal DP.');
            }
        });
    }

    public function messages(): array
    {
        return [
            'harga_final.*'                 => 'Isi harga final dengan angka rupiah lebih dari 0.',
            'dp_tanggal.before_or_equal'    => 'Tanggal DP belum terjadi. Isi tanggal uangnya masuk, paling lambat hari ini.',
            'dp_tanggal.*'                  => 'Tanggal DP tidak valid.',
            'lunas_tanggal.before_or_equal' => 'Tanggal pelunasan belum terjadi. Isi tanggal uangnya masuk, paling lambat hari ini.',
            'lunas_tanggal.*'               => 'Tanggal pelunasan tidak valid.',
        ];
    }
}
