<?php

namespace App\Models;

use App\Notifications\Lonceng;
use App\Services\Midtrans;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

/**
 * Satu percobaan bayar online lewat Midtrans. DP dan pelunasan resminya tetap tercatat di pemesanan.
 */
class Pembayaran extends Model
{
    public const MENUNGGU = 'menunggu';

    public const BERHASIL = 'berhasil';

    public const GAGAL = 'gagal';

    public const DIKEMBALIKAN = 'dikembalikan';

    public const BERLAKU_JAM = 24;

    protected $table = 'pembayaran';

    protected $fillable = ['order_id', 'jenis', 'nominal', 'status', 'metode', 'tautan', 'kedaluwarsa_at', 'dibayar_at', 'catatan'];

    protected $casts = ['nominal' => 'integer', 'kedaluwarsa_at' => 'datetime', 'dibayar_at' => 'datetime'];

    public function pemesanan(): BelongsTo
    {
        return $this->belongsTo(Pemesanan::class);
    }

    /**
     * Samakan dengan status asli di Midtrans. Aman dipanggil berulang kali.
     */
    public function sinkron(): void
    {
        $asli = Midtrans::status($this);
        $baru = $asli ? self::terjemahkan($asli) : ($this->kedaluwarsa_at?->isPast() ? self::GAGAL : self::MENUNGGU);

        if ($asli && ($asli['order_id'] !== $this->order_id || (int) round((float) $asli['gross_amount']) !== $this->nominal)) {
            throw new \RuntimeException("Nominal atau nomor transaksi {$this->order_id} tidak sama dengan catatan Midtrans.");
        }

        DB::transaction(function () use ($asli, $baru) {
            $pesanan = Pemesanan::lockForUpdate()->findOrFail($this->pemesanan_id);
            $bayar = self::lockForUpdate()->findOrFail($this->id);
            if (!$bayar->bolehMenjadi($baru)) {
                return;
            }

            $bayar->fill(['status' => $baru, 'metode' => $asli ? self::namaMetode($asli) : $bayar->metode]);
            if ($bayar->isDirty('status')) {
                if ($baru === self::BERHASIL) {
                    $waktu = Carbon::parse($asli['settlement_time'] ?? $asli['transaction_time'] ?? now('Asia/Jakarta'), 'Asia/Jakarta');
                    $bayar->dibayar_at = $waktu->copy()->setTimezone(config('app.timezone'));
                    $bayar->catatan = $bayar->catatKePesanan($pesanan, $waktu->toDateString());
                }
                $bayar->kabari($pesanan);
            }
            $bayar->save();
        });

        $this->refresh();
    }

    /**
     * Tutup halaman bayar yang tagihannya sudah berubah. Statusnya dicek dulu, siapa tahu uangnya sudah masuk.
     */
    public function tutup(): void
    {
        $this->sinkron();
        if ($this->status === self::MENUNGGU) {
            Midtrans::batalkan($this);
            $this->update(['status' => self::GAGAL]);
        }
    }

    /**
     * Jawaban lama yang datang terlambat tidak boleh menimpa pembayaran yang sudah masuk.
     */
    private function bolehMenjadi(string $baru): bool
    {
        return match ($this->status) {
            self::MENUNGGU => true,
            self::GAGAL    => $baru === self::BERHASIL,
            self::BERHASIL => $baru === self::DIKEMBALIKAN,
            default        => false,
        };
    }

    private static function terjemahkan(array $asli): string
    {
        return match ($asli['transaction_status']) {
            'settlement' => self::BERHASIL,
            'capture'    => ($asli['fraud_status'] ?? 'accept') === 'accept' ? self::BERHASIL : self::MENUNGGU,
            'expire', 'failure', 'cancel' => self::GAGAL,
            'refund', 'partial_refund', 'chargeback', 'partial_chargeback' => self::DIKEMBALIKAN,
            // Setelah ditolak, pelanggan masih bisa mencoba cara bayar lain di halaman yang sama.
            default      => self::MENUNGGU,
        };
    }

    private static function namaMetode(array $asli): string
    {
        $bank = $asli['va_numbers'][0]['bank'] ?? (isset($asli['permata_va_number']) ? 'permata' : null);

        return match ($asli['payment_type'] ?? null) {
            'qris'          => 'QRIS',
            'bank_transfer' => 'Virtual account ' . strtoupper((string) $bank),
            'echannel'      => 'Virtual account MANDIRI',
            'gopay'         => 'GoPay',
            'dana'          => 'DANA',
            'shopeepay'     => 'ShopeePay',
            'credit_card'   => 'Kartu',
            'cstore'        => ucfirst($asli['store'] ?? 'Minimarket'),
            default         => str_replace('_', ' ', ucfirst(substr($asli['payment_type'] ?? 'Online', 0, 40))),
        };
    }

    /**
     * Isi DP atau pelunasan di pesanan. Mengembalikan alasannya jika uang itu tidak cocok dengan tagihan.
     */
    private function catatKePesanan(Pemesanan $pesanan, string $tanggal): ?string
    {
        $tagihan = $pesanan->tagihan();
        $masalah = match (true) {
            $pesanan->status_pemesanan === 'Dibatalkan' => 'Pesanan sudah dibatalkan saat uang ini masuk.',
            !$tagihan                                   => 'Pesanan belum punya harga final.',
            (bool) $pesanan->lunas_tanggal              => 'Pesanan sudah tercatat lunas sebelum uang ini masuk.',
            $this->jenis === 'dp' && $pesanan->dp_tanggal => 'DP sudah tercatat sebelum uang ini masuk.',
            $this->nominal > $tagihan['sisa']           => 'Nominalnya lebih besar dari sisa tagihan.',
            $this->jenis === 'lunas' && $this->nominal < $tagihan['sisa'] => 'Nominalnya lebih kecil dari sisa tagihan.',
            default => null,
        };

        if (!$masalah) {
            $pesanan->fill($this->jenis === 'dp'
                ? ['dp_nominal' => $this->nominal, 'dp_tanggal' => $tanggal]
                : ['lunas_tanggal' => $tanggal])->saveOrFail();
        }

        return $masalah;
    }

    private function kabari(Pemesanan $pesanan): void
    {
        if (!in_array($this->status, [self::BERHASIL, self::DIKEMBALIKAN], true)) {
            return;
        }

        $nama = $this->jenis === 'dp' ? 'DP' : 'Pelunasan';
        $uang = Pemesanan::rupiah($this->nominal);
        $resi = $pesanan->kode_resi;
        $admin = '/admin/pesanan?cari=' . urlencode($resi);

        if ($this->status === self::DIKEMBALIKAN) {
            User::kabariAdmin("Dana dikembalikan ({$resi})", "{$nama} {$uang} dikembalikan lewat Midtrans. Periksa catatan pembayaran pesanan ini.", $admin);

            return;
        }

        if ($this->catatan) {
            User::kabariAdmin("Pembayaran perlu diperiksa ({$resi})", "{$uang} masuk lewat {$this->metode}. {$this->catatan}", $admin);
        } else {
            User::kabariAdmin("{$nama} masuk ({$resi})", "{$pesanan->user->name} membayar {$uang} lewat {$this->metode}.", $admin);
        }
        $isi = "{$uang} lewat {$this->metode} sudah kami terima. "
            . ($this->catatan ? 'Admin sedang mencocokkannya dengan tagihan Anda.' : 'Kuitansinya bisa diunduh di detail pesanan.');
        defer(fn () => $pesanan->user?->notify(new Lonceng("Pembayaran diterima ({$resi})", $isi, "/riwayat?buka={$pesanan->id}", email: true)));
    }
}
