<?php

declare(strict_types=1);

namespace Modules\Quoting\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Modules\Quoting\Database\Factories\QuoteFactory;
use Modules\Quoting\Domain\QuoteStatus;
use Modules\Shared\Database\Concerns\BelongsToDealer;
use Modules\Shared\Domain\QuoteId;

final class QuoteModel extends Model
{
    /** @use HasFactory<QuoteFactory> */
    use BelongsToDealer, HasFactory;

    protected $table = 'quotes';

    protected $guarded = [];

    public function lines(): HasMany
    {
        return $this->hasMany(QuoteLineModel::class, 'quote_id');
    }

    public function messages(): HasMany
    {
        return $this->hasMany(QuoteMessageModel::class, 'quote_id');
    }

    public function getRouteKeyName(): string
    {
        return 'number';
    }

    public function quoteId(): QuoteId
    {
        return QuoteId::from((int) $this->id);
    }

    public function status(): QuoteStatus
    {
        return QuoteStatus::from($this->getAttribute('status'));
    }

    protected function casts(): array
    {
        return [
            'total_rials' => 'integer',
            'expires_at' => 'immutable_datetime',
        ];
    }

    protected static function newFactory(): QuoteFactory
    {
        return QuoteFactory::new();
    }
}
