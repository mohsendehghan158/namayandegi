<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rebate_tiers', function (Blueprint $table): void {
            $table->id();
            $table->string('ladder_code', 64)->default('default')->index();
            $table->string('label');
            $table->bigInteger('from_rials');
            $table->decimal('percent', 5, 2);
            $table->timestamps();

            $table->unique(['ladder_code', 'from_rials']);
        });

        Schema::create('rebate_periods', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('dealer_id')->index();
            $table->string('period_key', 16)->index();
            $table->string('ladder_code', 64)->default('default');
            $table->bigInteger('volume_rials')->default(0);
            $table->bigInteger('accrued_rials')->default(0);
            $table->timestamp('settled_at')->nullable();
            $table->timestamps();

            $table->unique(['dealer_id', 'period_key']);
        });

        // ردیف‌های حجم، برای اینکه «چرا این عدد؟» پاسخ داشته باشد.
        Schema::create('rebate_volume_entries', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('dealer_id')->index();
            $table->string('period_key', 16)->index();
            $table->unsignedBigInteger('order_id')->index();
            $table->bigInteger('amount_rials');
            $table->timestamp('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('rebate_volume_entries');
        Schema::dropIfExists('rebate_periods');
        Schema::dropIfExists('rebate_tiers');
    }
};
