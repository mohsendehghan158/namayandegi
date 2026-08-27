<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quotes', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('dealer_id')->index();
            $table->string('number')->unique();
            $table->string('status', 32)->index();
            $table->string('payment_term', 32)->nullable();
            $table->bigInteger('total_rials')->default(0);
            $table->unsignedBigInteger('requested_by_user_id')->nullable();
            $table->unsignedBigInteger('priced_by_user_id')->nullable();
            $table->unsignedBigInteger('converted_order_id')->nullable()->index();
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamps();
        });

        Schema::create('quote_lines', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('quote_id')->constrained('quotes')->cascadeOnDelete();
            $table->unsignedBigInteger('product_id')->index();
            $table->string('sku');
            $table->string('name');
            $table->unsignedInteger('quantity');
            $table->bigInteger('list_unit_price_rials')->default(0);
            $table->bigInteger('offered_unit_price_rials')->nullable();

            // بهای تمام‌شده فقط برای محاسبهٔ حاشیه است و هرگز به پرتال
            // برنمی‌گردد — Resource پرتال این ستون را نمی‌بیند.
            $table->bigInteger('cost_unit_rials')->default(0);
            $table->timestamps();
        });

        Schema::create('quote_messages', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('quote_id')->constrained('quotes')->cascadeOnDelete();
            $table->unsignedBigInteger('author_user_id')->nullable();
            $table->string('author_side', 16);
            $table->text('body');
            $table->timestamp('created_at')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quote_messages');
        Schema::dropIfExists('quote_lines');
        Schema::dropIfExists('quotes');
    }
};
