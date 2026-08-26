<?php

declare(strict_types=1);

namespace Modules\Shared\Http\Middleware;

use Closure;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\Response;

/**
 * هدر Idempotency-Key از کلاینت، پاسخ اولین تلاش کش می‌شود.
 *
 * سناریویی که این را لازم می‌کند: نماینده روی «ثبت سفارش» می‌زند، شبکه قطع
 * می‌شود، دوباره می‌زند. بدون این لایه دو سفارش ثبت شده و دو بار اعتبار رزرو
 * شده است. کلید یکتا در دیتابیس نوشته می‌شود، پس چند سرور هم مشکلی ندارد.
 */
final class EnsureIdempotency
{
    private const string HEADER = 'Idempotency-Key';

    private const array METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];

    private const int RETENTION_HOURS = 24;

    public function handle(Request $request, Closure $next): Response
    {
        if (! in_array($request->getMethod(), self::METHODS, true)) {
            return $next($request);
        }

        $key = trim((string) $request->header(self::HEADER));

        if ($key === '') {
            return new JsonResponse([
                'message' => 'برای این درخواست هدر Idempotency-Key اجباری است.',
                'code' => 'idempotency_key_required',
            ], Response::HTTP_BAD_REQUEST);
        }

        $fingerprint = hash('sha256', implode('|', [
            (string) $request->user()?->getAuthIdentifier(),
            $request->getMethod(),
            $request->path(),
            $key,
        ]));

        $payloadHash = hash('sha256', $request->getContent());

        $existing = DB::table('idempotency_keys')->where('fingerprint', $fingerprint)->first();

        if ($existing !== null) {
            return $this->replay($existing, $payloadHash);
        }

        try {
            DB::table('idempotency_keys')->insert([
                'fingerprint' => $fingerprint,
                'idempotency_key' => $key,
                'payload_hash' => $payloadHash,
                'locked_at' => now(),
                'expires_at' => now()->addHours(self::RETENTION_HOURS),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        } catch (UniqueConstraintViolationException) {
            // مسابقهٔ دو درخواست هم‌زمان با یک کلید؛ برندهٔ درج، پاسخ را می‌سازد.
            return $this->replay(
                DB::table('idempotency_keys')->where('fingerprint', $fingerprint)->first(),
                $payloadHash,
            );
        }

        $response = $next($request);

        if ($response->getStatusCode() < 500) {
            DB::table('idempotency_keys')->where('fingerprint', $fingerprint)->update([
                'response_status' => $response->getStatusCode(),
                'response_body' => $response->getContent(),
                'completed_at' => now(),
                'updated_at' => now(),
            ]);
        } else {
            // خطای سرور قابل تکرار است؛ کلید را آزاد کن تا تلاش بعدی واقعاً اجرا شود.
            DB::table('idempotency_keys')->where('fingerprint', $fingerprint)->delete();
        }

        return $response;
    }

    private function replay(?object $record, string $payloadHash): Response
    {
        if ($record === null) {
            return new JsonResponse([
                'message' => 'وضعیت این کلید قابل تشخیص نیست؛ دوباره تلاش کنید.',
                'code' => 'idempotency_unresolved',
            ], Response::HTTP_CONFLICT);
        }

        if ($record->payload_hash !== $payloadHash) {
            return new JsonResponse([
                'message' => 'این کلید قبلاً با محتوای دیگری استفاده شده است.',
                'code' => 'idempotency_key_reused',
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        if ($record->completed_at === null) {
            return new JsonResponse([
                'message' => 'درخواست قبلی با همین کلید هنوز در حال پردازش است.',
                'code' => 'idempotency_in_flight',
            ], Response::HTTP_CONFLICT);
        }

        return new Response(
            $record->response_body ?? '',
            (int) $record->response_status,
            ['Content-Type' => 'application/json', 'Idempotent-Replay' => 'true'],
        );
    }
}
