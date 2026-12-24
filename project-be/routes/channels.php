<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('pengguna.{id}', fn ($user, $id) => (int) $user->id === (int) $id);

// Hanya untuk tanda "sedang mengetik" antarbrowser; isi pesan tidak lewat kanal ini.
Broadcast::channel('chat.{pelanggan}', fn ($user, $pelanggan) => $user->isAdmin() || (int) $user->id === (int) $pelanggan);
