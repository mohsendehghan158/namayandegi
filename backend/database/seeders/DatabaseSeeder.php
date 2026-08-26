<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Modules\Credit\Application\Ports\CreditAccounts;
use Modules\DealerNetwork\Contracts\Role;
use Modules\DealerNetwork\Infrastructure\Eloquent\Dealer;
use Modules\DealerNetwork\Infrastructure\Eloquent\User;
use Modules\Pricing\Infrastructure\Eloquent\PriceListItemModel;
use Modules\Pricing\Infrastructure\Eloquent\PriceListModel;
use Modules\Pricing\Infrastructure\Eloquent\PricingRuleModel;
use Modules\Quota\Application\Ports\QuotaAllocations;
use Modules\Quota\Domain\QuotaPeriod;
use Modules\Shared\Domain\Money;
use Modules\Shared\Domain\ProductId;
use Modules\Sync\Application\ImportCatalog;

/**
 * دادهٔ نمونه برای توسعهٔ فرانت.
 *
 * کاتالوگ از همان بدل حسابداری می‌آید تا مسیر واقعی همگام‌سازی هم از روز
 * اول اجرا شده باشد، نه اینکه فقط چند ردیف دستی درج شود.
 */
final class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        app(ImportCatalog::class)();

        $dealers = [
            ['code' => 'D-1042', 'name' => 'نمایندگی البرز', 'tier' => 'silver', 'limit' => 250_000_000],
            ['code' => 'D-1088', 'name' => 'نمایندگی فارس', 'tier' => 'gold', 'limit' => 600_000_000],
            ['code' => 'D-1130', 'name' => 'نمایندگی گیلان', 'tier' => 'bronze', 'limit' => 120_000_000],
        ];

        foreach ($dealers as $index => $spec) {
            $dealer = Dealer::query()->create([
                'code' => $spec['code'],
                'name' => $spec['name'],
                'tier' => $spec['tier'],
                'status' => 'active',
                'province' => 'استان نمونه',
                'sales_rep' => 'کارشناس ۱',
                'joined_at' => now()->subYears(2),
            ]);

            app(CreditAccounts::class)->ensureAccount($dealer->id(), Money::rials($spec['limit']));

            User::query()->create([
                'name' => 'مدیر '.$spec['name'],
                'email' => 'dealer'.($index + 1).'@example.test',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'dealer_id' => $dealer->id,
                'role' => Role::DealerOwner->value,
                'active' => true,
            ]);
        }

        foreach ([Role::Admin, Role::SalesRep, Role::Finance] as $role) {
            User::query()->create([
                'name' => $role->label(),
                'email' => $role->value.'@example.test',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'dealer_id' => null,
                'role' => $role->value,
                'active' => true,
            ]);
        }

        $this->seedPricing();
        $this->seedQuotas();
        $this->seedRebateLadder();
    }

    private function seedPricing(): void
    {
        $list = PriceListModel::query()->create([
            'code' => 'PL-BASE',
            'name' => 'لیست قیمت پایه ۱۴۰۵',
            'dealer_tier' => null,
            'active' => true,
            'effective_from' => now()->subMonths(3),
        ]);

        $prices = ['SKU-1001' => 1_400_000, 'SKU-1002' => 890_000, 'SKU-2001' => 3_450_000];

        foreach ($prices as $sku => $rials) {
            $productId = DB::table('products')->where('sku', $sku)->value('id');

            if ($productId !== null) {
                PriceListItemModel::query()->create([
                    'price_list_id' => $list->id,
                    'product_id' => $productId,
                    'unit_price_rials' => $rials,
                ]);
            }
        }

        $rules = [
            ['code' => 'tier-silver', 'label' => 'تخفیف سطح نقره‌ای', 'kind' => 'tier', 'priority' => 20, 'percent' => 5.0, 'dealer_tier' => 'silver'],
            ['code' => 'tier-gold', 'label' => 'تخفیف سطح طلایی', 'kind' => 'tier', 'priority' => 20, 'percent' => 8.0, 'dealer_tier' => 'gold'],
            ['code' => 'vol-10', 'label' => 'پلکان ۱۰ تایی', 'kind' => 'volume', 'priority' => 30, 'percent' => 5.0, 'min_quantity' => 10],
            ['code' => 'vol-50', 'label' => 'پلکان ۵۰ تایی', 'kind' => 'volume', 'priority' => 31, 'percent' => 5.0, 'min_quantity' => 50],
            ['code' => 'cash', 'label' => 'تخفیف نقدی', 'kind' => 'payment_term', 'priority' => 50, 'percent' => 2.0, 'payment_term' => 'cash'],
            ['code' => 'credit-90', 'label' => 'کارمزد مهلت ۹۰ روزه', 'kind' => 'payment_surcharge', 'priority' => 51, 'percent' => 3.0, 'payment_term' => 'credit_90'],
        ];

        foreach ($rules as $rule) {
            PricingRuleModel::query()->create($rule + ['active' => true, 'exclusive' => false, 'requires_code' => false]);
        }
    }

    private function seedQuotas(): void
    {
        $periodKey = QuotaPeriod::Monthly->keyFor(new \DateTimeImmutable);
        $productId = DB::table('products')->where('sku', 'SKU-2001')->value('id');

        if ($productId === null) {
            return;
        }

        foreach (Dealer::query()->get() as $dealer) {
            app(QuotaAllocations::class)->allocate(
                $dealer->id(),
                ProductId::from((int) $productId),
                $periodKey,
                quantity: 40,
                behaviour: 'require_approval',
            );
        }
    }

    private function seedRebateLadder(): void
    {
        $tiers = [
            ['label' => 'برنزی', 'from_rials' => 500_000_000, 'percent' => 1.0],
            ['label' => 'نقره‌ای', 'from_rials' => 1_000_000_000, 'percent' => 2.0],
            ['label' => 'طلایی', 'from_rials' => 2_000_000_000, 'percent' => 3.5],
        ];

        foreach ($tiers as $tier) {
            DB::table('rebate_tiers')->insert($tier + [
                'ladder_code' => 'default',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        }
    }
}
