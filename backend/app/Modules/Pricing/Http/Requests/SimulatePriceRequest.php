<?php

declare(strict_types=1);

namespace Modules\Pricing\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Modules\Shared\Domain\PaymentTerm;

final class SimulatePriceRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'dealer_id' => ['required', 'integer', 'min:1'],
            'product_id' => ['required', 'integer', 'min:1'],
            'quantity' => ['required', 'integer', 'min:1', 'max:100000'],
            'payment_term' => ['required', 'string', 'in:'.implode(',', array_column(PaymentTerm::cases(), 'value'))],
            'campaign_codes' => ['sometimes', 'array'],
            'campaign_codes.*' => ['string', 'max:64'],
        ];
    }
}
