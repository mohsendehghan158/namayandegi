<?php

declare(strict_types=1);

namespace Modules\Ordering\Tests\Unit;

use Modules\Ordering\Domain\IllegalTransition;
use Modules\Ordering\Domain\OrderStateMachine;
use Modules\Ordering\Domain\OrderStatus;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

final class OrderStateMachineTest extends TestCase
{
    #[Test]
    #[DataProvider('transitionTable')]
    public function it_knows_which_transitions_are_legal(
        OrderStatus $from,
        OrderStatus $to,
        bool $expected,
    ): void {
        $this->assertSame($expected, (new OrderStateMachine)->can($from, $to));
    }

    /** @return iterable<string, array{OrderStatus, OrderStatus, bool}> */
    public static function transitionTable(): iterable
    {
        yield 'ثبت' => [OrderStatus::Draft, OrderStatus::CreditReview, true];
        yield 'اعتبار → مالی' => [OrderStatus::CreditReview, OrderStatus::FinanceReview, true];
        yield 'اعتبار → تخفیف' => [OrderStatus::CreditReview, OrderStatus::DiscountReview, true];
        yield 'مالی → جمع‌آوری' => [OrderStatus::FinanceReview, OrderStatus::Collecting, true];
        yield 'جمع‌آوری → ارسال' => [OrderStatus::Collecting, OrderStatus::Shipping, true];
        yield 'ارسال → تحویل' => [OrderStatus::Shipping, OrderStatus::Delivered, true];

        yield 'پرش از مالی' => [OrderStatus::CreditReview, OrderStatus::Collecting, false];
        yield 'پرش به تحویل' => [OrderStatus::Draft, OrderStatus::Delivered, false];
        yield 'عقب‌گرد' => [OrderStatus::Shipping, OrderStatus::Collecting, false];
        yield 'لغو پس از تحویل' => [OrderStatus::Delivered, OrderStatus::Cancelled, false];
        yield 'احیای لغوشده' => [OrderStatus::Cancelled, OrderStatus::Draft, false];

        // بعد از ترک انبار دیگر لغو ساده ممکن نیست؛ مسیرش مرجوعی است.
        yield 'لغو حین ارسال' => [OrderStatus::Shipping, OrderStatus::Cancelled, false];
    }

    #[Test]
    public function terminal_states_have_no_way_out(): void
    {
        $machine = new OrderStateMachine;

        $this->assertSame([], $machine->allowedFrom(OrderStatus::Delivered));
        $this->assertSame([], $machine->allowedFrom(OrderStatus::Cancelled));
    }

    #[Test]
    public function every_status_has_a_transition_table_entry(): void
    {
        $machine = new OrderStateMachine;

        foreach (OrderStatus::cases() as $status) {
            // اگر وضعیت جدیدی اضافه شود و جدول به‌روز نشود، اینجا می‌ترکد.
            $this->assertIsArray($machine->allowedFrom($status));
        }
    }

    #[Test]
    public function an_illegal_transition_names_both_ends(): void
    {
        $this->expectException(IllegalTransition::class);
        $this->expectExceptionMessage('تحویل شده');

        (new OrderStateMachine)->assert(OrderStatus::Draft, OrderStatus::Delivered);
    }

    #[Test]
    public function only_pre_delivery_states_hold_a_credit_reservation(): void
    {
        $this->assertFalse(OrderStatus::Draft->holdsReservation());
        $this->assertTrue(OrderStatus::CreditReview->holdsReservation());
        $this->assertTrue(OrderStatus::Shipping->holdsReservation());
        $this->assertFalse(OrderStatus::Delivered->holdsReservation());
        $this->assertFalse(OrderStatus::Cancelled->holdsReservation());
    }
}
