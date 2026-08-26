<?php

declare(strict_types=1);

namespace Modules\Invoicing\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;

/**
 * صندوق خروجی مودیان.
 *
 * ردیفش در همان تراکنشی نوشته می‌شود که فاکتور ساخته می‌شود. اگر سرور
 * وسط کار بمیرد، «قصد ارسال» باقی مانده و job بعدی تخلیه‌اش می‌کند —
 * هیچ صورتحسابی گم نمی‌شود.
 */
final class TaxSubmissionModel extends Model
{
    protected $table = 'tax_invoice_outbox';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'payload' => 'array',
            'attempts' => 'integer',
            'submitted_at' => 'immutable_datetime',
            'settled_at' => 'immutable_datetime',
        ];
    }
}
