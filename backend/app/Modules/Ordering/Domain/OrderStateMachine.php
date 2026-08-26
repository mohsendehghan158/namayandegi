<?php

declare(strict_types=1);

namespace Modules\Ordering\Domain;

/**
 * ماشین حالت سفارش.
 *
 * جدول گذارها اینجا و فقط اینجاست. هر جای دیگری که status را دست بزند،
 * روزی یک مسیر می‌سازد که از کارتابل رد نشده — به همین دلیل مدل Eloquent
 * وضعیت را مستقیم set نمی‌کند و همیشه از این کلاس رد می‌شود.
 */
final class OrderStateMachine
{
    /** @var array<string, list<OrderStatus>> */
    private const array TRANSITIONS = [
        'draft' => [OrderStatus::CreditReview, OrderStatus::Cancelled],
        'credit_review' => [OrderStatus::DiscountReview, OrderStatus::FinanceReview, OrderStatus::Cancelled],
        'discount_review' => [OrderStatus::FinanceReview, OrderStatus::Cancelled],
        'finance_review' => [OrderStatus::Collecting, OrderStatus::Cancelled],
        'collecting' => [OrderStatus::Shipping, OrderStatus::Cancelled],
        'shipping' => [OrderStatus::Delivered],
        'delivered' => [],
        'cancelled' => [],
    ];

    /** @return list<OrderStatus> */
    public function allowedFrom(OrderStatus $from): array
    {
        return self::TRANSITIONS[$from->value];
    }

    public function can(OrderStatus $from, OrderStatus $to): bool
    {
        return in_array($to, $this->allowedFrom($from), true);
    }

    /** @throws IllegalTransition */
    public function assert(OrderStatus $from, OrderStatus $to): void
    {
        if (! $this->can($from, $to)) {
            throw new IllegalTransition($from, $to);
        }
    }
}
