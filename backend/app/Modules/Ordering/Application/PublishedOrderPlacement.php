<?php

declare(strict_types=1);

namespace Modules\Ordering\Application;

use Modules\Ordering\Contracts\OrderPlacement;
use Modules\Shared\Domain\DealerId;
use Modules\Shared\Domain\PaymentTerm;
use Modules\Shared\Domain\UserId;

final class PublishedOrderPlacement implements OrderPlacement
{
    public function __construct(private readonly PlaceOrder $place) {}

    public function place(
        DealerId $dealer,
        array $lines,
        string $paymentTerm,
        UserId $placedBy,
        ?string $note = null,
    ): int {
        return ($this->place)(
            dealer: $dealer,
            requestedLines: $lines,
            paymentTerm: PaymentTerm::from($paymentTerm),
            placedBy: $placedBy,
            note: $note,
        )->order->value;
    }
}
