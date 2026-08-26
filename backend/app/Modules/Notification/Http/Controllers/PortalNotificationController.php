<?php

declare(strict_types=1);

namespace Modules\Notification\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Modules\Notification\Contracts\Channel;
use Modules\Notification\Infrastructure\Eloquent\NotificationDeliveryModel;

final class PortalNotificationController
{
    public function index(Request $request): array
    {
        $items = NotificationDeliveryModel::query()
            ->where('channel', Channel::InApp->value)
            ->when($request->boolean('unread'), fn ($q) => $q->whereNull('read_at'))
            ->latest('id')
            ->paginate(perPage: min($request->integer('per_page', 20), 100));

        return [
            'data' => $items->getCollection()->map(fn (NotificationDeliveryModel $n) => [
                'id' => $n->id,
                'event' => $n->event,
                'subject' => $n->subject,
                'body' => $n->body,
                'read' => $n->read_at !== null,
                'at' => $n->created_at?->toIso8601String(),
            ])->all(),
            'meta' => ['total' => $items->total()],
        ];
    }

    public function markRead(NotificationDeliveryModel $notification): JsonResponse
    {
        $notification->forceFill(['read_at' => now()])->save();

        return new JsonResponse(null, 204);
    }

    public function notices(): array
    {
        return [
            'data' => DB::table('notices')
                ->whereNotNull('published_at')
                ->orderByDesc('pinned')
                ->orderByDesc('published_at')
                ->limit(50)
                ->get()
                ->map(fn ($n) => [
                    'id' => $n->id,
                    'title' => $n->title,
                    'body' => $n->body,
                    'pinned' => (bool) $n->pinned,
                    'published_at' => $n->published_at,
                ])->all(),
        ];
    }
}
