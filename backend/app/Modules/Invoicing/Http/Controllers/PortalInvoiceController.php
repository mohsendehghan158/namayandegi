<?php

declare(strict_types=1);

namespace Modules\Invoicing\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Modules\Invoicing\Http\Resources\InvoiceResource;
use Modules\Invoicing\Infrastructure\Eloquent\InvoiceModel;

final class PortalInvoiceController
{
    public function index(Request $request): AnonymousResourceCollection
    {
        return InvoiceResource::collection(
            InvoiceModel::query()
                ->latest('issued_at')
                ->paginate(perPage: min($request->integer('per_page', 20), 100)),
        );
    }

    public function show(InvoiceModel $invoice): InvoiceResource
    {
        return new InvoiceResource($invoice);
    }
}
