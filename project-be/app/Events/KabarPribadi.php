<?php

namespace App\Events;

use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Contracts\Broadcasting\ShouldRescue;

/**
 * Tanda bahwa ada data baru untuk pengguna tertentu. Isinya tidak ikut disiarkan;
 * browser mengambilnya lewat API yang memeriksa hak akses.
 */
class KabarPribadi implements ShouldBroadcastNow, ShouldRescue
{
    /**
     * @param array<int, int> $penerima
     */
    public function __construct(public array $penerima, public string $jenis, public array $data = [])
    {
    }

    public function broadcastOn(): array
    {
        return array_map(fn (int $id) => new PrivateChannel("pengguna.{$id}"), $this->penerima);
    }

    public function broadcastAs(): string
    {
        return 'KabarPribadi';
    }

    public function broadcastWith(): array
    {
        return ['jenis' => $this->jenis] + $this->data;
    }
}
