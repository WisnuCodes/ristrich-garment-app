<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UbahProfilRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name'             => ['required', 'string', 'max:255'],
            'email'            => ['required', 'string', 'email', 'max:255', Rule::unique('users', 'email')->ignore($this->user()->id)],
            'phone_number'     => ['required', 'string', 'max:30'],
            // Email dipakai untuk masuk dan memulihkan akun, jadi menggantinya butuh kata sandi.
            'current_password' => $this->input('email') === $this->user()->email
                ? ['nullable']
                : ['required', 'string', 'current_password:sanctum'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required'             => 'Nama lengkap wajib diisi.',
            'name.max'                  => 'Nama lengkap maksimal 255 karakter.',
            'email.required'            => 'Alamat email wajib diisi.',
            'email.email'               => 'Format email tidak valid.',
            'email.unique'              => 'Alamat email ini sudah dipakai akun lain.',
            'phone_number.required'     => 'Nomor WhatsApp wajib diisi untuk konfirmasi produksi.',
            'phone_number.max'          => 'Nomor WhatsApp maksimal 30 karakter.',
            'current_password.required' => 'Isi kata sandi Anda untuk mengganti email.',
            'current_password.*'        => 'Kata sandi tidak cocok.',
        ];
    }
}
