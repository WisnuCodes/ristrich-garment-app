<?php

namespace App\Providers;

use App\Events\KabarPribadi;
use Illuminate\Notifications\Events\NotificationSent;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Event::listen(function (NotificationSent $event) {
            if ($event->channel === 'database') {
                broadcast(new KabarPribadi([$event->notifiable->id], 'lonceng'));
            }
        });
    }
}
