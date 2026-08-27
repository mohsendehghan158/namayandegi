<?php

declare(strict_types=1);

namespace Modules\Rebate\Http\Controllers;

use Modules\Rebate\Application\Ports\RebateLedger;
use Modules\Rebate\Domain\RebateTier;
use Modules\Shared\Domain\Clock;
use Modules\Shared\Support\DealerContext;

/** باشگاه پاداش: پلهٔ فعلی، فاصله تا پلهٔ بعد، و اثر آن بر کل دوره. */
final class PortalRebateController
{
    public function __construct(
        private readonly RebateLedger $ledger,
        private readonly DealerContext $context,
        private readonly Clock $clock,
    ) {}

    public function show(): array
    {
        $dealer = $this->context->dealer();
        $ladder = $this->ledger->ladderFor($dealer);
        $periodKey = $this->clock->now()->format('Y');
        $volume = $this->ledger->volumeFor($dealer, $periodKey);

        if ($ladder === null) {
            return ['data' => ['enrolled' => false, 'period' => $periodKey, 'volume' => $volume->rials]];
        }

        return [
            'data' => [
                'enrolled' => true,
                'period' => $periodKey,
                'volume' => $volume->rials,
                'current_tier' => $ladder->tierFor($volume)?->label,
                'current_rate' => $ladder->rateFor($volume),
                'accrued' => $ladder->accrualFor($volume)->rials,
                'next_tier' => $ladder->nextTier($volume)?->label,
                'gap_to_next' => $ladder->gapToNextTier($volume)?->rials,
                'uplift_at_next' => $ladder->upliftAtNextTier($volume)?->rials,
                'tiers' => array_map(fn (RebateTier $t) => [
                    'label' => $t->label,
                    'from' => $t->fromVolume->rials,
                    'percent' => $t->percent,
                ], $ladder->tiers()),
            ],
        ];
    }
}
