<?php

declare(strict_types=1);

namespace Modules\Ordering\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Modules\Shared\Domain\PaymentTerm;

final class PlaceOrderRequest extends FormRequest
{
    public function rules(): array
    {
        return [
            'lines' => ['required', 'array', 'min:1', 'max:200'],
            'lines.*.product_id' => ['required', 'integer', 'min:1', 'exists:products,id'],
            'lines.*.quantity' => ['required', 'integer', 'min:1', 'max:100000'],
            'payment_term' => ['required', 'string', 'in:'.implode(',', array_column(PaymentTerm::cases(), 'value'))],
            'note' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'lines.required' => 'سفارش بدون ردیف قابل ثبت نیست.',
            'lines.*.product_id.exists' => 'یکی از کالاهای سفارش در کاتالوگ وجود ندارد.',
        ];
    }
}
