<?php

declare(strict_types=1);

namespace Modules\Pricing\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Modules\Pricing\Database\Factories\PricingRuleFactory;

final class PricingRuleModel extends Model
{
    /** @use HasFactory<PricingRuleFactory> */
    use HasFactory;

    protected $table = 'pricing_rules';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'priority' => 'integer',
            'exclusive' => 'boolean',
            'active' => 'boolean',
            'requires_code' => 'boolean',
            'percent' => 'float',
            'amount_rials' => 'integer',
            'min_quantity' => 'integer',
            'starts_at' => 'immutable_datetime',
            'ends_at' => 'immutable_datetime',
        ];
    }

    protected static function newFactory(): PricingRuleFactory
    {
        return PricingRuleFactory::new();
    }
}
