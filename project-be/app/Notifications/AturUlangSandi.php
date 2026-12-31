<?php

namespace App\Notifications;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Notifications\Messages\MailMessage;

class AturUlangSandi extends ResetPassword
{
    /** @param bool $undangan akun dibuatkan admin, jadi pemiliknya belum pernah punya sandi */
    public function __construct(#[\SensitiveParameter] $token, private readonly bool $undangan = false)
    {
        parent::__construct($token);
    }

    public function toMail($notifiable): MailMessage
    {
        $berlaku = 'Tautan ini berlaku ' . config('auth.passwords.users.expire') . ' menit. ';

        return (new MailMessage)
            ->from(config('mail.from.address'), config('workshop.nama'))
            ->subject($this->undangan ? 'Akun Anda sudah dibuat, tinggal buat kata sandi' : 'Atur ulang kata sandi akun Anda')
            ->view(['emails.pesan', 'emails.pesan-teks'], [
                'judul'    => $this->undangan ? 'Buat kata sandi Anda' : 'Atur ulang kata sandi',
                'paragraf' => [
                    "Halo {$notifiable->name},",
                    $this->undangan
                        ? 'Admin kami sudah membuatkan akun untuk Anda dengan email ini. Buat kata sandi lewat tombol di bawah, lalu masuk untuk memesan dan melihat pesanan Anda.'
                        : 'Kami menerima permintaan untuk mengganti kata sandi akun Anda. Tekan tombol di bawah untuk membuat kata sandi baru.',
                ],
                'tombol'   => $this->undangan ? 'Buat kata sandi' : 'Buat kata sandi baru',
                'tautan'   => config('workshop.url_situs') . '/atur-sandi?' . http_build_query([
                    'token' => $this->token,
                    'email' => $notifiable->getEmailForPasswordReset(),
                ]),
                'catatan'  => $berlaku . ($this->undangan
                    ? 'Jika sudah lewat, minta tautan baru lewat "Lupa kata sandi" di halaman masuk.'
                    : 'Jika Anda tidak memintanya, abaikan email ini. Kata sandi Anda tidak berubah.'),
            ]);
    }
}
