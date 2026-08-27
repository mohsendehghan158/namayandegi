<?php

declare(strict_types=1);

namespace Modules\Credit\Application\Ports;

use Modules\Credit\Domain\CreditAccountState;
use Modules\Credit\Domain\LedgerKind;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\Reason;
use Modules\Shared\Domain\UserId;

interface CreditAccounts
{
    /**
     * خواندن حساب با قفل ردیف. باید داخل یک تراکنش صدا زده شود.
     *
     * بدون این قفل، کنترل سقف تزئینی است: دو سفارش هم‌زمان از یک نمایندگی
     * هر دو مانده را «کافی» می‌بینند و نماینده از سقفش عبور می‌کند.
     */
    public function lockForUpdate(DealerId $dealer): CreditAccountState;

    public function read(DealerId $dealer): CreditAccountState;

    /**
     * افزودن یک ردیف به دفتر و به‌روزرسانی مانده مادی‌شده، با هم.
     *
     * @param  array<string, mixed>  $meta
     */
    public function append(
        DealerId $dealer,
        LedgerKind $kind,
        Money $delta,
        array $meta = [],
        ?Reason $reason = null,
        ?UserId $actor = null,
    ): void;

    public function setManualBlock(DealerId $dealer, bool $blocked, Reason $reason, UserId $actor): void;

    public function setLimit(DealerId $dealer, Money $limit, Reason $reason, UserId $actor): void;

    public function ensureAccount(DealerId $dealer, Money $limit): void;
}
