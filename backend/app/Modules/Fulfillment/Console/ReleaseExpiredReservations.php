<?php

declare(strict_types=1);

namespace Modules\Fulfillment\Console;

use Illuminate\Console\Command;
use Modules\Fulfillment\Infrastructure\Eloquent\StockReservationModel;

final class ReleaseExpiredReservations extends Command
{
    protected $signature = 'fulfillment:release-expired';

    protected $description = 'آزادسازی رزروهای موجودی که مهلتشان تمام شده است';

    public function handle(): int
    {
        $released = StockReservationModel::query()
            ->whereNull('released_at')
            ->whereNotNull('expires_at')
            ->where('expires_at', '<=', now())
            ->update(['released_at' => now(), 'updated_at' => now()]);

        $this->info("{$released} رزرو منقضی آزاد شد.");

        return self::SUCCESS;
    }
}
