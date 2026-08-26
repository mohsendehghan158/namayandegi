<?php

declare(strict_types=1);

namespace Modules\Payments\Application\Ports;

use Modules\Payments\Domain\ChequeInquiry;

/**
 * پورت استعلام صیاد. مثل مودیان، سه پیاده‌سازی دارد و همه یک قرارداد
 * مشترک را پاس می‌کنند.
 */
interface ChequeInquiryGateway
{
    /** @throws InquiryUnavailable */
    public function inquire(string $sayadId): ChequeInquiry;
}
