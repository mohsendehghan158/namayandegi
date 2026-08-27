<?php

declare(strict_types=1);

namespace Modules\Sync\Infrastructure;

use Illuminate\Support\Facades\Http;
use Modules\Sync\Application\Ports\ErpGateway;
use Modules\Sync\Contracts\ErpProduct;
use Modules\Sync\Contracts\ErpStockLevel;
use RuntimeException;

/**
 * آداپتور واقعی. نگاشت نام فیلدها فقط اینجاست — هیچ جای دیگر کدبیس
 * نمی‌داند حسابداری فیلدش را «ItemCode» صدا می‌زند.
 */
final class SepidarGateway implements ErpGateway
{
    public function __construct(
        private readonly string $baseUrl,
        private readonly string $token,
        private readonly int $timeoutSeconds = 60,
    ) {}

    public function products(?string $changedSince = null): iterable
    {
        foreach ($this->get('/api/items', array_filter(['changedSince' => $changedSince])) as $row) {
            yield new ErpProduct(
                erpRef: (string) $row['ItemID'],
                sku: (string) $row['ItemCode'],
                name: (string) $row['Title'],
                groupCode: (string) ($row['GroupCode'] ?? 'general'),
                unit: (string) ($row['UnitTitle'] ?? 'عدد'),
                taxCode: (string) ($row['TaxCode'] ?? ''),
                active: (bool) ($row['IsActive'] ?? true),
            );
        }
    }

    public function stockLevels(): iterable
    {
        foreach ($this->get('/api/inventories') as $row) {
            yield new ErpStockLevel(
                sku: (string) $row['ItemCode'],
                warehouse: (string) ($row['StockCode'] ?? 'main'),
                onHand: (int) ($row['Quantity'] ?? 0),
            );
        }
    }

    public function name(): string
    {
        return 'sepidar';
    }

    /**
     * @param  array<string, mixed>  $query
     * @return array<int, array<string, mixed>>
     */
    private function get(string $path, array $query = []): array
    {
        $response = Http::baseUrl($this->baseUrl)
            ->timeout($this->timeoutSeconds)
            ->withToken($this->token)
            ->get($path, $query);

        if (! $response->successful()) {
            throw new RuntimeException("حسابداری پاسخ {$response->status()} داد.");
        }

        return $response->json() ?? [];
    }
}
