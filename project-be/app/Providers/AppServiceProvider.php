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
        // Tanpa OPcache, "php artisan serve" membaca ulang seluruh Laravel di setiap request.
        if ($this->app->isLocal() && $this->app->runningInConsole() && !extension_loaded('Zend OPcache')) {
            $_SERVER['PHP_INI_SCAN_DIR'] = getenv('PHP_INI_SCAN_DIR').PATH_SEPARATOR.base_path('php');
            putenv('PHP_INI_SCAN_DIR='.$_SERVER['PHP_INI_SCAN_DIR']);
        }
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
