<?php

declare(strict_types=1);

namespace Modules\Quoting\Infrastructure\Eloquent;

use Illuminate\Database\Eloquent\Model;

/** رشتهٔ مذاکره: هر پیام با نویسنده و نقشش. */
final class QuoteMessageModel extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'quote_messages';

    protected $guarded = [];
}
