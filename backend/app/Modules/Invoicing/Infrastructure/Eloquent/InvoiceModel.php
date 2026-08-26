<?php

declare(strict_types=1);

namespace Modules\Invoicing\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Modules\Invoicing\Database\Factories\InvoiceFactory;
use Modules\Shared\Database\Concerns\BelongsToDealer;
use Modules\Shared\Domain\InvoiceId;

final class InvoiceModel extends Model
{
    /** @use HasFactory<InvoiceFactory> */
    use BelongsToDealer, HasFactory;

    protected $table = 'invoices';

    protected $guarded = [];

    public function lines(): HasMany
    {
        return $this->hasMany(InvoiceLineModel::class, 'invoice_id');
    }

    public function getRouteKeyName(): string
    {
        return 'number';
    }

    public function invoiceId(): InvoiceId
    {
        return InvoiceId::from((int) $this->id);
    }

    protected function casts(): array
    {
        return [
            'net_rials' => 'integer',
            'vat_rials' => 'integer',
            'gross_rials' => 'integer',
            'settled_rials' => 'integer',
            'issued_at' => 'immutable_datetime',
            'due_at' => 'immutable_datetime',
        ];
    }

    protected static function newFactory(): InvoiceFactory
    {
        return InvoiceFactory::new();
    }
}
