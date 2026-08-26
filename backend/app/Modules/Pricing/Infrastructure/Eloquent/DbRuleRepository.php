<?php

declare(strict_types=1);

namespace Modules\Pricing\Infrastructure\Eloquent;

use Modules\Pricing\Application\Ports\RuleRepository;
use Modules\Pricing\Domain\PricingContext;
use Modules\Pricing\Infrastructure\RuleFactory;

final class DbRuleRepository implements RuleRepository
{
    public function __construct(private readonly RuleFactory $factory) {}

    public function activeRules(PricingContext $ctx): array
    {
        $rows = PricingRuleModel::query()
            ->where('active', true)
            ->where(fn ($q) => $q->whereNull('product_id')->orWhere('product_id', $ctx->product->value))
            ->where(fn ($q) => $q->whereNull('dealer_id')->orWhere('dealer_id', $ctx->dealer->value))
            ->where(fn ($q) => $q->whereNull('product_group')->orWhere('product_group', $ctx->productGroup))
            ->orderBy('priority')
            ->get();

        return array_values($rows->map(fn ($row) => $this->factory->fromModel($row))->all());
    }
}
