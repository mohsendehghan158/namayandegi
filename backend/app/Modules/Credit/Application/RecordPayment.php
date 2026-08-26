<?php

declare(strict_types=1);

namespace Modules\Credit\Application;

use Illuminate\Support\Facades\DB;
use Modules\Credit\Application\Ports\CreditAccounts;
use Modules\Credit\Domain\LedgerKind;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\InvoiceId;
use Modules\Shared\Domain\Money;

final class RecordPayment
{
    public function __construct(private readonly CreditAccounts $accounts) {}

    public function __invoke(DealerId $dealer, Money $amount, InvoiceId $invoice): void
    {
        DB::transaction(function () use ($dealer, $amount, $invoice): void {
            $this->accounts->lockForUpdate($dealer);

            $this->accounts->append(
                dealer: $dealer,
                kind: LedgerKind::PaymentReceived,
                delta: $amount,
                meta: ['invoice_id' => $invoice->value],
            );
        });
    }
}
