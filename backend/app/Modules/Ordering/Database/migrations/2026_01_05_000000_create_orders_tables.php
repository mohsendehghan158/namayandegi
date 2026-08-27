<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('dealer_id')->index();
            $table->string('number')->unique();
            $table->string('status', 32)->index();
            $table->string('payment_term', 32);
            $table->bigInteger('subtotal_rials');
            $table->bigInteger('discount_rials');
            $table->bigInteger('total_rials');
            $table->unsignedBigInteger('placed_by_user_id')->nullable();
            $table->timestamp('placed_at')->nullable()->index();
            $table->string('credit_block_reason', 64)->nullable();
            $table->text('note')->nullable();
            $table->timestamps();
        });

        Schema::create('order_lines', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->unsignedBigInteger('product_id')->index();
            $table->string('sku');
            $table->string('name');
            $table->unsignedInteger('quantity');
            $table->unsignedInteger('delivered_quantity')->default(0);
            $table->bigInteger('list_unit_price_rials');
            $table->bigInteger('unit_price_rials');
            $table->bigInteger('line_total_rials');

            // ردِ محاسبهٔ قیمت، همان‌طور که در لحظهٔ ثبت بوده است.
            // بدون این، شش ماه بعد که قواعد عوض شده‌اند، «چرا این قیمت؟»
            // دیگر قابل بازسازی نیست.
            $table->json('price_trace')->nullable();
            $table->timestamps();
        });

        Schema::create('order_transitions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->string('from_status', 32);
            $table->string('to_status', 32);
            $table->unsignedBigInteger('actor_user_id')->nullable();
            $table->text('reason')->nullable();
            $table->timestamp('created_at')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_transitions');
        Schema::dropIfExists('order_lines');
        Schema::dropIfExists('orders');
    }
};
