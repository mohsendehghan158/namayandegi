<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // مانده مادی‌شده: چیزی که قفل می‌شود و خوانده می‌شود.
        Schema::create('credit_accounts', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('dealer_id')->unique();
            $table->bigInteger('limit_rials')->default(0);
            $table->bigInteger('reserved_rials')->default(0);
            $table->bigInteger('invoiced_rials')->default(0);
            $table->bigInteger('overdue_rials')->default(0);
            $table->boolean('manually_blocked')->default(false);
            $table->string('block_reason', 32)->nullable();
            $table->timestamps();
        });

        // دفتر: فقط افزودنی. هیچ ستون updated_at ندارد چون هیچ ردیفی
        // بعد از نوشتن تغییر نمی‌کند — اصلاح یعنی ردیف جدید.
        Schema::create('credit_ledger_entries', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('dealer_id')->index();
            $table->string('kind', 32)->index();
            $table->bigInteger('delta_rials');
            $table->bigInteger('free_after_rials');
            $table->text('reason')->nullable();
            $table->unsignedBigInteger('actor_user_id')->nullable();
            $table->json('meta')->nullable();
            $table->timestamp('created_at')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('credit_ledger_entries');
        Schema::dropIfExists('credit_accounts');
    }
};
