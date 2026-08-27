<?php

declare(strict_types=1);

namespace Modules\Ordering\Domain;

use DomainException;

final class IllegalTransition extends DomainException
{
    public function __construct(
        public readonly OrderStatus $from,
        public readonly OrderStatus $to,
    ) {
        parent::__construct("گذار از «{$from->label()}» به «{$to->label()}» مجاز نیست.");
    }
}
