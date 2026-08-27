<?php

declare(strict_types=1);

namespace Modules\Notification\Application;

use Modules\Notification\Contracts\Channel;

final readonly class NotificationTemplate
{
    /** @param list<Channel> $channels */
    public function __construct(
        public string $subject,
        public string $body,
        public array $channels,
    ) {}

    /**
     * @param  array<string, scalar|null>  $data
     * @return array{subject:string, body:string}
     */
    public function render(array $data): array
    {
        $replace = [];

        foreach ($data as $key => $value) {
            $replace['{'.$key.'}'] = (string) $value;
        }

        return [
            'subject' => strtr($this->subject, $replace),
            'body' => strtr($this->body, $replace),
        ];
    }
}
