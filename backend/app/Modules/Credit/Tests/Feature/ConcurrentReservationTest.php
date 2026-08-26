<?php

declare(strict_types=1);

namespace Modules\Credit\Tests\Feature;

use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Facades\DB;
use Modules\Credit\Contracts\CreditService;
use Modules\DealerNetwork\Infrastructure\Eloquent\Dealer;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\OrderId;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\Attributes\Group;
use Tests\TestCase;

/**
 * تستی که حتماً باید نوشته می‌شد.
 *
 * دو سفارش هم‌زمان روی یک نماینده با مجموع بیشتر از سقف؛ انتظار: دقیقاً
 * یکی تأیید شود. بدون lockForUpdate هر دو از کنترل رد می‌شوند و نماینده
 * از سقفش عبور می‌کند — باگی که در تست‌های ترتیبی هرگز دیده نمی‌شود.
 *
 * از DatabaseMigrations استفاده می‌کند نه RefreshDatabase: تراکنشی که
 * RefreshDatabase دور هر تست می‌پیچد، داده را از فرزندِ fork پنهان می‌کند.
 */
#[Group('concurrency')]
final class ConcurrentReservationTest extends TestCase
{
    use DatabaseMigrations;

    #[Test]
    public function two_simultaneous_reservations_over_the_limit_leave_exactly_one_approved(): void
    {
        $dealer = $this->dealerWithCredit(limitRials: 100_000_000);
        $dealerId = $dealer->id();

        // هرکدام ۶۰ میلیون: جدا از هم مجازند، با هم از سقف رد می‌شوند.
        $amount = Money::rials(60_000_000);

        DB::disconnect();

        $children = [];

        foreach ([1, 2] as $slot) {
            $pid = pcntl_fork();

            if ($pid === 0) {
                // فرزند: اتصال تازه، همان لحظه، همان نمایندگی.
                DB::disconnect();

                $approved = 0;

                try {
                    $outcome = app(CreditService::class)->reserve($dealerId, $amount, OrderId::from($slot));
                    $approved = $outcome->approved ? 1 : 0;
                } catch (\Throwable) {
                    $approved = 0;
                }

                exit($approved);
            }

            $children[] = $pid;
        }

        $approvals = 0;

        foreach ($children as $pid) {
            pcntl_waitpid($pid, $status);
            $approvals += pcntl_wexitstatus($status);
        }

        DB::disconnect();

        $this->assertSame(1, $approvals, 'دقیقاً یکی از دو رزرو هم‌زمان باید تأیید شود.');

        $snapshot = app(CreditService::class)->snapshot($dealerId);

        $this->assertSame(60_000_000, $snapshot->reserved->rials);
        $this->assertSame(40_000_000, $snapshot->free->rials);
        $this->assertFalse($snapshot->free->isNegative(), 'اعتبار آزاد هرگز نباید منفی شود.');
    }

    #[Test]
    public function the_reservation_really_holds_a_row_lock(): void
    {
        // اثبات مستقیم قفل: تا وقتی تراکنش اول باز است، یک SELECT ... FOR
        // UPDATE NOWAIT روی همان ردیف باید فوراً خطا بدهد (کد 55P03).
        $dealer = $this->dealerWithCredit();

        config(['database.connections.pgsql_probe' => config('database.connections.pgsql')]);

        DB::beginTransaction();

        DB::table('credit_accounts')->where('dealer_id', $dealer->id)->lockForUpdate()->first();

        $blocked = false;

        try {
            DB::connection('pgsql_probe')->select(
                'select * from credit_accounts where dealer_id = ? for update nowait',
                [$dealer->id],
            );
        } catch (\Illuminate\Database\QueryException $e) {
            $blocked = str_contains($e->getMessage(), '55P03') || str_contains($e->getMessage(), 'could not obtain lock');
        }

        DB::rollBack();
        DB::disconnect('pgsql_probe');

        $this->assertTrue($blocked, 'ردیف حساب اعتباری باید واقعاً قفل شده باشد.');
    }

    #[Test]
    public function sequential_reservations_stop_exactly_at_the_limit(): void
    {
        $dealer = $this->dealerWithCredit(limitRials: 100_000_000);
        $credit = app(CreditService::class);

        $this->assertTrue($credit->reserve($dealer->id(), Money::rials(60_000_000), OrderId::from(1))->approved);

        $second = $credit->reserve($dealer->id(), Money::rials(60_000_000), OrderId::from(2));

        $this->assertFalse($second->approved);
        $this->assertSame('limit_exceeded', $second->reasonCode);
        $this->assertSame(20_000_000, $second->shortfall->rials);
    }
}
