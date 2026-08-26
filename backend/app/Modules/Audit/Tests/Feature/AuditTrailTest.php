<?php

declare(strict_types=1);

namespace Modules\Audit\Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Modules\Credit\Application\Ports\CreditAccounts;
use Modules\Credit\Application\ReleaseCreditBlock;
use Modules\DealerNetwork\Contracts\Role;
use Modules\Shared\Domain\Reason;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

final class AuditTrailTest extends TestCase
{
    use RefreshDatabase;

    #[Test]
    public function releasing_a_credit_block_always_lands_in_the_audit_log_with_its_reason(): void
    {
        $dealer = $this->dealerWithCredit();
        $actor = $this->staffUser(Role::Finance);

        app(CreditAccounts::class)->setManualBlock(
            $dealer->id(),
            true,
            new Reason('بلاک به‌دلیل بررسی پروندهٔ حقوقی نمایندگی.'),
            $actor->userId(),
        );

        app(ReleaseCreditBlock::class)(
            $dealer->id(),
            new Reason('پروندهٔ حقوقی مختومه شد و مدارک تکمیل است.'),
            $actor->userId(),
        );

        $this->assertDatabaseHas('audit_logs', [
            'action' => 'credit.block_released',
            'subject_type' => 'dealer',
            'subject_id' => (string) $dealer->id,
            'actor_user_id' => $actor->id,
            'reason' => 'پروندهٔ حقوقی مختومه شد و مدارک تکمیل است.',
        ]);
    }

    #[Test]
    public function a_reason_shorter_than_the_minimum_cannot_even_be_constructed(): void
    {
        // ضمانت واقعی اینجاست، نه در اعتبارسنجی فرم: صدا زدن اکشن بدون
        // دلیلِ معتبر اصلاً ممکن نیست.
        $this->expectException(\InvalidArgumentException::class);

        new Reason('کوتاه');
    }

    #[Test]
    public function the_audit_log_is_readable_by_staff_and_invisible_to_dealers(): void
    {
        $dealer = $this->dealerWithCredit();

        $this->actingAs($this->staffUser(Role::Admin))
            ->getJson('/api/v1/admin/audit')
            ->assertOk()
            ->assertJsonStructure(['data', 'meta']);

        $this->actingAs($this->dealerUser($dealer))
            ->getJson('/api/v1/admin/audit')
            ->assertForbidden();
    }
}
