<?php

namespace App\Notifications;

use App\Models\Pemesanan;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class KabarPesanan extends Notification
{
    public const DISETUJUI = 'disetujui';
    public const DIBATALKAN = 'dibatalkan';
    public const SELESAI = 'selesai';
    public const DIKIRIM = 'dikirim';

    public function __construct(public Pemesanan $pesanan, public string $kabar)
    {
    }

    public function via(object $notifiable): array
    {
        // Lonceng lebih dulu, jadi tetap masuk walaupun server email gagal.
        return ['database', 'mail'];
    }

    public function toArray(object $notifiable): array
    {
        [$judul, $isi] = $this->pesan();

        return [
            'judul'  => "{$judul} ({$this->pesanan->kode_resi})",
            'isi'    => $isi,
            'tautan' => "/riwayat?buka={$this->pesanan->id}",
        ];
    }

    /**
     * @return array{string, string, array<string, ?string>}
     */
    private function pesan(): array
    {
        $p = $this->pesanan;
        $kirim = $p->metode_pengiriman === 'kirim';

        return match ($this->kabar) {
            self::DISETUJUI => [
                'Pesanan Anda disetujui',
                'Desain dan rincian pesanan sudah kami periksa. Pesanan masuk ke jadwal produksi.',
                ['Target selesai' => $p->target_selesai?->locale('id')->translatedFormat('l, j F Y')],
            ],
            self::DIBATALKAN => [
                'Pesanan Anda dibatalkan',
                'Pesanan ini tidak dilanjutkan. Hubungi kami lewat WhatsApp jika ada pertanyaan.'
                    . ($p->dp_tanggal || $p->lunas_tanggal ? ' Uang yang sudah Anda bayar diselesaikan bersama admin.' : ''),
                ['Alasan' => $p->alasan_batal],
            ],
            self::SELESAI => [
                'Pesanan Anda selesai diproduksi',
                $kirim
                    ? 'Pakaian sudah lolos pemeriksaan akhir. Kami kabari lagi setelah paket diserahkan ke ekspedisi.'
                    : 'Pakaian sudah lolos pemeriksaan akhir. Hubungi kami untuk mengatur pengambilan di workshop.',
                [],
            ],
            self::DIKIRIM => [
                'Pesanan Anda sudah dikirim',
                $p->nomor_resi_ekspedisi
                    ? 'Paket sudah diserahkan ke pengantar. Pakai nomor resi ekspedisi di bawah untuk melacak posisinya.'
                    : 'Paket sudah diserahkan ke pengantar.',
                [
                    'Ekspedisi'            => $p->ekspedisi,
                    'Nomor resi ekspedisi' => $p->nomor_resi_ekspedisi,
                    'Tanggal kirim'        => $p->dikirim_tanggal?->locale('id')->translatedFormat('j F Y'),
                    'Alamat tujuan'        => $p->alamat_pengiriman,
                ],
            ],
        };
    }

    public function toMail(object $notifiable): MailMessage
    {
        $p = $this->pesanan;
        [$judul, $isi, $rincian] = $this->pesan();
        $sisa = $this->kabar === self::DIBATALKAN ? 0 : ($p->tagihan()['sisa'] ?? 0);

        return (new MailMessage)
            ->from(config('mail.from.address'), config('workshop.nama'))
            ->replyTo(config('workshop.email'), config('workshop.nama'))
            ->subject("{$judul} ({$p->kode_resi})")
            ->view(['emails.pesan', 'emails.pesan-teks'], [
                'judul'    => $judul,
                'paragraf' => ["Halo {$notifiable->name},", $isi],
                'rincian'  => array_filter([
                    'Nomor pesanan' => $p->kode_resi,
                    'Pesanan'       => "{$p->kategori_pakaian}, {$p->total_pcs} pcs",
                    ...$rincian,
                    'Sisa tagihan'  => $sisa > 0 ? Pemesanan::rupiah($sisa) : null,
                ]),
                'tombol'   => 'Lihat status pesanan',
                'tautan'   => config('workshop.url_situs') . '/lacak?resi=' . urlencode($p->kode_resi),
            ]);
    }
}
