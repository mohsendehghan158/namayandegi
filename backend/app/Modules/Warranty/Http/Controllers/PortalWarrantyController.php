<?php

declare(strict_types=1);

namespace Modules\Warranty\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Modules\Shared\Support\DealerContext;
use Modules\Warranty\Infrastructure\Eloquent\RepairRequestModel;
use Modules\Warranty\Infrastructure\Eloquent\SerialModel;
use Modules\Warranty\Infrastructure\Eloquent\WarrantyRegistrationModel;

final class PortalWarrantyController
{
    public function __construct(private readonly DealerContext $context) {}

    public function index(Request $request): array
    {
        $registrations = WarrantyRegistrationModel::query()
            ->latest('id')
            ->paginate(perPage: min($request->integer('per_page', 20), 100));

        return [
            'data' => $registrations->getCollection()->map(fn (WarrantyRegistrationModel $r) => [
                'id' => $r->id,
                'serial' => $r->serial,
                'customer_name' => $r->customer_name,
                'registered_at' => $r->registered_at?->format('Y-m-d'),
                'expires_at' => $r->expires_at?->format('Y-m-d'),
                'active' => $r->isActive(),
            ])->all(),
            'meta' => ['total' => $registrations->total()],
        ];
    }

    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'serial' => ['required', 'string', 'max:64', 'exists:serials,serial', 'unique:warranty_registrations,serial'],
            'customer_name' => ['required', 'string', 'max:191'],
            'customer_phone' => ['required', 'string', 'max:32'],
        ]);

        $serial = SerialModel::query()->where('serial', $validated['serial'])->firstOrFail();

        $registration = WarrantyRegistrationModel::query()->create([
            'dealer_id' => $this->context->dealer()->value,
            'serial' => $serial->serial,
            'customer_name' => $validated['customer_name'],
            'customer_phone' => $validated['customer_phone'],
            'registered_at' => now(),
            'expires_at' => now()->addMonths((int) $serial->warranty_months),
        ]);

        return new JsonResponse([
            'data' => ['id' => $registration->id, 'expires_at' => $registration->expires_at?->format('Y-m-d')],
        ], 201);
    }

    public function requestRepair(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'serial' => ['required', 'string', 'max:64', 'exists:serials,serial'],
            'fault_description' => ['required', 'string', 'min:10', 'max:2000'],
        ]);

        $registration = WarrantyRegistrationModel::query()->where('serial', $validated['serial'])->first();

        $repair = RepairRequestModel::query()->create([
            'dealer_id' => $this->context->dealer()->value,
            'reference' => 'RMA-'.strtoupper(Str::random(8)),
            'serial' => $validated['serial'],
            'fault_description' => $validated['fault_description'],
            'under_warranty' => $registration?->isActive() ?? false,
        ]);

        return new JsonResponse([
            'data' => ['reference' => $repair->reference, 'under_warranty' => $repair->under_warranty],
        ], 201);
    }
}
