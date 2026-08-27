<?php

declare(strict_types=1);

namespace Modules\Notification\Application;

use Modules\Notification\Contracts\Channel;

/** قالب‌ها یک‌جا، تا افزودن رویداد جدید یک ردیف باشد نه یک کلاس. */
final class NotificationTemplates
{
    /** @var array<string, NotificationTemplate> */
    private array $templates;

    public function __construct()
    {
        $this->templates = [
            'order.placed' => new NotificationTemplate(
                subject: 'سفارش {number} ثبت شد',
                body: 'سفارش {number} به مبلغ {total} ریال ثبت شد و در حال بررسی است.',
                channels: [Channel::InApp],
            ),
            'order.credit_blocked' => new NotificationTemplate(
                subject: 'سفارش {number} در انتظار بررسی اعتبار',
                body: 'سفارش {number} به‌دلیل {reason} در کارتابل اعتبار قرار گرفت.',
                channels: [Channel::InApp, Channel::Sms],
            ),
            'order.delivered' => new NotificationTemplate(
                subject: 'سفارش {number} تحویل شد',
                body: 'سفارش {number} تحویل شد و فاکتور آن در حال صدور است.',
                channels: [Channel::InApp, Channel::Sms],
            ),
        ];
    }

    public function for(string $event): ?NotificationTemplate
    {
        return $this->templates[$event] ?? null;
    }
}
