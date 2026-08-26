<?php

declare(strict_types=1);

namespace Modules\Payments\Application\Ports;

use RuntimeException;

final class InquiryUnavailable extends RuntimeException {}
