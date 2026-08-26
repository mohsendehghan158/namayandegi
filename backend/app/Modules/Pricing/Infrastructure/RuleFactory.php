<?php

declare(strict_types=1);

namespace Modules\Pricing\Infrastructure;

use InvalidArgumentException;
use Modules\Shared\Domain\PaymentTerm;
use Modules\Pricing\Domain\PricingRule;
use Modules\Pricing\Domain\Rules\CampaignDiscount;
use Modules\Pricing\Domain\Rules\ContractPrice;
use Modules\Pricing\Domain\Rules\PaymentTermDiscount;
use Modules\Pricing\Domain\Rules\TierDiscount;
use Modules\Pricing\Domain\Rules\VolumeDiscount;
use Modules\Pricing\Infrastructure\Eloquent\PricingRuleModel;
use Modules\Shared\Domain\Money;

/**
 * تنها جایی که «ردیف دیتابیس» به «قاعدهٔ دامنه» تبدیل می‌شود.
 *
 * افزودن نوع قاعدهٔ جدید یعنی یک کلاس در Domain/Rules و یک شاخه اینجا —
 * و هیچ تغییری در موتور محاسبه.
 */
final class RuleFactory
{
    public function fromModel(PricingRuleModel $row): PricingRule
    {
        return match ($row->kind) {
            'volume' => new VolumeDiscount(
                code: $row->code,
                label: $row->label,
                priority: $row->priority,
                minQuantity: (int) $row->min_quantity,
                percent: (float) $row->percent,
                exclusive: $row->exclusive,
                productGroup: $row->product_group,
            ),
            'tier' => new TierDiscount(
                code: $row->code,
                label: $row->label,
                priority: $row->priority,
                tier: (string) $row->dealer_tier,
                percent: (float) $row->percent,
                exclusive: $row->exclusive,
            ),
            'payment_term' => PaymentTermDiscount::discount(
                code: $row->code,
                label: $row->label,
                priority: $row->priority,
                term: PaymentTerm::from((string) $row->payment_term),
                percent: (float) $row->percent,
                exclusive: $row->exclusive,
            ),
            'payment_surcharge' => PaymentTermDiscount::surcharge(
                code: $row->code,
                label: $row->label,
                priority: $row->priority,
                term: PaymentTerm::from((string) $row->payment_term),
                percent: (float) $row->percent,
                exclusive: $row->exclusive,
            ),
            'campaign' => new CampaignDiscount(
                code: $row->code,
                label: $row->label,
                priority: $row->priority,
                percent: (float) $row->percent,
                startsAt: $row->starts_at?->toDateTimeImmutable(),
                endsAt: $row->ends_at?->toDateTimeImmutable(),
                productGroup: $row->product_group,
                requiresCode: $row->requires_code,
                exclusive: $row->exclusive,
            ),
            'contract' => new ContractPrice(
                code: $row->code,
                label: $row->label,
                priority: $row->priority,
                price: Money::rials((int) $row->amount_rials),
                dealerId: (int) $row->dealer_id,
            ),
            default => throw new InvalidArgumentException("نوع قاعدهٔ ناشناخته: {$row->kind}"),
        };
    }
}
