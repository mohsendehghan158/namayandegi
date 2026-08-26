<?php

declare(strict_types=1);

namespace Modules\DealerNetwork\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Modules\DealerNetwork\Http\Resources\DealerResource;
use Modules\DealerNetwork\Infrastructure\Eloquent\Dealer;

final class DealerController
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $dealers = Dealer::query()
            ->when($request->string('status')->toString(), fn ($q, $s) => $q->where('status', $s))
            ->when($request->string('tier')->toString(), fn ($q, $t) => $q->where('tier', $t))
            ->when($request->string('q')->toString(), fn ($q, $term) => $q->where(
                fn ($inner) => $inner->where('name', 'like', "%{$term}%")->orWhere('code', 'like', "%{$term}%")
            ))
            ->orderBy('name')
            ->paginate(perPage: min($request->integer('per_page', 25), 100));

        return DealerResource::collection($dealers);
    }

    public function show(Dealer $dealer): DealerResource
    {
        return new DealerResource($dealer);
    }
}
