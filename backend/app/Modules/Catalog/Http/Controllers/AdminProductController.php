<?php

declare(strict_types=1);

namespace Modules\Catalog\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Modules\Catalog\Http\Resources\ProductResource;
use Modules\Catalog\Infrastructure\Eloquent\Product;

final class AdminProductController
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $products = Product::query()
            ->when($request->string('q')->toString(), fn ($q, $term) => $q->where(
                fn ($inner) => $inner->where('name', 'like', "%{$term}%")->orWhere('sku', 'like', "%{$term}%")
            ))
            ->orderBy('sku')
            ->paginate(perPage: min($request->integer('per_page', 25), 100));

        return ProductResource::collection($products);
    }

    public function show(Product $product): ProductResource
    {
        return new ProductResource($product);
    }

    public function store(Request $request): ProductResource
    {
        $data = $request->validate($this->rules());

        return new ProductResource(Product::query()->create($data));
    }

    public function update(Request $request, Product $product): ProductResource
    {
        $product->update($request->validate($this->rules($product->id)));

        return new ProductResource($product->refresh());
    }

    /** @return array<string, list<string>> */
    private function rules(?int $ignoreId = null): array
    {
        return [
            'sku' => ['required', 'string', 'max:64', 'unique:products,sku'.($ignoreId ? ",{$ignoreId}" : '')],
            'name' => ['required', 'string', 'max:191'],
            'description' => ['nullable', 'string'],
            'group_code' => ['required', 'string', 'max:64'],
            'unit' => ['required', 'string', 'max:32'],
            // بدون شناسهٔ کالا/خدمت، صورتحساب الکترونیکی رد می‌شود.
            'tax_code' => ['required', 'string', 'max:32'],
            'active' => ['boolean'],
        ];
    }
}
