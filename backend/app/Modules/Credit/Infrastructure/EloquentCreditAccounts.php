<?php

declare(strict_types=1);

namespace Modules\Credit\Infrastructure;

use Modules\Credit\Application\Ports\CreditAccounts;
use Modules\Credit\Domain\BlockReason;
use Modules\Credit\Domain\CreditAccountState;
use Modules\Credit\Domain\CreditPosition;
use Modules\Credit\Domain\LedgerKind;
use Modules\Credit\Infrastructure\Eloquent\CreditAccountModel;
use Modules\Credit\Infrastructure\Eloquent\CreditLedgerEntryModel;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\Reason;
use Modules\Shared\Domain\UserId;
use RuntimeException;

/**
 * دفتر افزودنی + مانده مادی‌شده.
 *
 * چرا هر دو: مانده را می‌شود ارزان قفل کرد و خواند، و دفتر باعث می‌شود
 * وقتی نماینده سر عدد بحث می‌کند، تفکیک مصرف قابل بازسازی باشد.
 * تست LedgerReconstructionTest نگه می‌دارد که این دو از هم فاصله نگیرند.
 */
final class EloquentCreditAccounts implements CreditAccounts
{
    public function lockForUpdate(DealerId $dealer): CreditAccountState
    {
        $row = CreditAccountModel::query()
            ->where('dealer_id', $dealer->value)
            ->lockForUpdate()
            ->first();

        return $this->toState($dealer, $row);
    }

    public function read(DealerId $dealer): CreditAccountState
    {
        $row = CreditAccountModel::query()->where('dealer_id', $dealer->value)->first();

        return $this->toState($dealer, $row);
    }

    public function append(
        DealerId $dealer,
        LedgerKind $kind,
        Money $delta,
        array $meta = [],
        ?Reason $reason = null,
        ?UserId $actor = null,
    ): void {
        if ($kind->requiresReason() && $reason === null) {
            throw new RuntimeException("ردیف {$kind->value} بدون دلیل قابل ثبت نیست.");
        }

        $row = CreditAccountModel::query()->where('dealer_id', $dealer->value)->first()
            ?? throw new RuntimeException("حساب اعتباری نمایندگی {$dealer->value} وجود ندارد.");

        $position = $this->positionOf($row)->apply($kind, $delta);

        $row->forceFill([
            'limit_rials' => $position->limit->rials,
            'reserved_rials' => $position->reserved->rials,
            'invoiced_rials' => $position->invoiced->rials,
        ])->save();

        CreditLedgerEntryModel::query()->create([
            'dealer_id' => $dealer->value,
            'kind' => $kind->value,
            'delta_rials' => $delta->rials,
            'free_after_rials' => $position->free()->rials,
            'reason' => $reason?->text,
            'actor_user_id' => $actor?->value,
            'meta' => $meta,
        ]);
    }

    public function setManualBlock(DealerId $dealer, bool $blocked, Reason $reason, UserId $actor): void
    {
        $row = CreditAccountModel::query()->where('dealer_id', $dealer->value)->first()
            ?? throw new RuntimeException("حساب اعتباری نمایندگی {$dealer->value} وجود ندارد.");

        $row->forceFill([
            'manually_blocked' => $blocked,
            'block_reason' => $blocked ? BlockReason::ManualBlock->value : null,
        ])->save();

        CreditLedgerEntryModel::query()->create([
            'dealer_id' => $dealer->value,
            'kind' => LedgerKind::Adjustment->value,
            'delta_rials' => 0,
            'free_after_rials' => $this->positionOf($row)->free()->rials,
            'reason' => $reason->text,
            'actor_user_id' => $actor->value,
            'meta' => ['manual_block' => $blocked],
        ]);
    }

    public function setLimit(DealerId $dealer, Money $limit, Reason $reason, UserId $actor): void
    {
        $current = $this->read($dealer)->position->limit;

        $this->append(
            dealer: $dealer,
            kind: LedgerKind::LimitChange,
            delta: $limit->minus($current),
            meta: ['from' => $current->rials, 'to' => $limit->rials],
            reason: $reason,
            actor: $actor,
        );
    }

    public function ensureAccount(DealerId $dealer, Money $limit): void
    {
        CreditAccountModel::query()->firstOrCreate(
            ['dealer_id' => $dealer->value],
            [
                'limit_rials' => $limit->rials,
                'reserved_rials' => 0,
                'invoiced_rials' => 0,
                'overdue_rials' => 0,
                'manually_blocked' => false,
            ],
        );
    }

    private function toState(DealerId $dealer, ?CreditAccountModel $row): CreditAccountState
    {
        if ($row === null) {
            throw new RuntimeException("حساب اعتباری نمایندگی {$dealer->value} وجود ندارد.");
        }

        return new CreditAccountState(
            dealer: $dealer,
            position: $this->positionOf($row),
            manuallyBlocked: (bool) $row->manually_blocked,
            blockReason: $row->block_reason === null ? null : BlockReason::from($row->block_reason),
        );
    }

    private function positionOf(CreditAccountModel $row): CreditPosition
    {
        return new CreditPosition(
            limit: Money::rials((int) $row->limit_rials),
            reserved: Money::rials((int) $row->reserved_rials),
            invoiced: Money::rials((int) $row->invoiced_rials),
            overdue: Money::rials((int) $row->overdue_rials),
        );
    }
}
