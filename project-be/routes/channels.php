<?php

use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('pengguna.{id}', fn ($user, $id) => (int) $user->id === (int) $id);
