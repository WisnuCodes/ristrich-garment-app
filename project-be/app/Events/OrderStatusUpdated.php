<?php

namespace App\Events;

use App\Http\Resources\TrackingResource;
use App\Models\Pemesanan;
use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Contracts\Broadcasting\ShouldRescue;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Arr;

class OrderStatusUpdated implements ShouldBroadcastNow, ShouldRescue
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public Pemesanan $pesanan;

    /**
     * Create a new event instance.
     */
    public function __construct(Pemesanan $pesanan)
    {
        $this->pesanan = $pesanan;
    }

    /**
     * The channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new Channel('tracking.' . $this->pesanan->kode_resi),
            new Channel('orders'),
        ];
    }

    /**
     * The event's broadcast name.
     */
    public function broadcastAs(): string
    {
        return 'OrderStatusUpdated';
    }

    /**
     * Get the data to broadcast.
     *
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        // Kanal 'orders' terbuka untuk siapa saja, jadi resi ekspedisi hanya lewat API lacak.
        return Arr::except((new TrackingResource($this->pesanan))->resolve(), 'nomor_resi_ekspedisi');
    }
}
