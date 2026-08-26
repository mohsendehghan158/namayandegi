<?php

declare(strict_types=1);

namespace Modules\Pricing\Contracts;

interface PriceService
{
    /** @throws PriceUnavailable */
    public function quote(PriceRequest $request): QuotedPrice;

    /**
     * @param  list<PriceRequest>  $requests
     * @return list<QuotedPrice>
     *
     * @throws PriceUnavailable
     */
    public function quoteMany(array $requests): array;
}
