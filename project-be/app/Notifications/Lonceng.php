<?php

namespace App\Notifications;

use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Pemberitahuan umum untuk lonceng di situs, dengan salinan email bila diminta.
 */
class Lonceng extends Notification
{
    public function __construct(
        public string $judul,
        public string $isi,
        public string $tautan,
        public bool $email = false,
    ) {
    }

    public function via(object $notifiable): array
    {
        return $this->email ? ['database', 'mail'] : ['database'];
    }

    public function toArray(object $notifiable): array
    {
        return ['judul' => $this->judul, 'isi' => $this->isi, 'tautan' => $this->tautan];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->from(config('mail.from.address'), config('workshop.nama'))
            ->replyTo(config('workshop.email'), config('workshop.nama'))
            ->subject($this->judul)
            ->view(['emails.pesan', 'emails.pesan-teks'], [
                'judul'    => $this->judul,
                'paragraf' => ["Halo {$notifiable->name},", $this->isi],
                'tombol'   => 'Lihat rincian',
                'tautan'   => config('workshop.url_situs') . $this->tautan,
            ]);
    }
}
