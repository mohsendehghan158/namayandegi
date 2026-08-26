<?php

declare(strict_types=1);

namespace Modules\Invoicing\Application\Ports;

use RuntimeException;

/** خطای قابل تلاش مجدد. صف با backoff دوباره امتحان می‌کند. */
final class GatewayUnavailable extends RuntimeException {}
