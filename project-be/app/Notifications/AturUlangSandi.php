<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;

class AturUlangSandi extends ResetPassword
{
    public function toMail($notifiable): MailMessage
    {
        return (new MailMessage)
            ->from(config('mail.from.address'), config('workshop.nama'))
            ->subject('Atur ulang kata sandi akun Anda')
            ->view(['emails.pesan', 'emails.pesan-teks'], [
                'judul'    => 'Atur ulang kata sandi',
                'paragraf' => [
                    "Halo {$notifiable->name},",
                    'Kami menerima permintaan untuk mengganti kata sandi akun Anda. Tekan tombol di bawah untuk membuat kata sandi baru.',
                ],
                'tombol'   => 'Buat kata sandi baru',
                'tautan'   => config('workshop.url_situs') . '/atur-sandi?' . http_build_query([
                    'token' => $this->token,
                    'email' => $notifiable->getEmailForPasswordReset(),
                ]),
                'catatan'  => 'Tautan ini berlaku ' . config('auth.passwords.users.expire') . ' menit. Jika Anda tidak memintanya, abaikan email ini. Kata sandi Anda tidak berubah.',
            ]);
    }
}
