<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('stock_items', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('product_id')->index();
            $table->string('warehouse', 64)->default('main')->index();
            $table->integer('on_hand_qty')->default(0);
            $table->timestamp('synced_at')->nullable();
            $table->timestamps();

            $table->unique(['product_id', 'warehouse']);
        });

        Schema::create('stock_reservations', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('product_id')->index();
            $table->unsignedBigInteger('order_id')->index();
            $table->string('warehouse', 64)->default('main');
            $table->unsignedInteger('quantity');

            // null یعنی رزرو قطعی (سفارش تأییدشده)؛ مقداردار یعنی نگه‌داشتن
            // موقت که اگر تأیید نشود، خودش آزاد می‌شود.
            $table->timestamp('expires_at')->nullable()->index();
            $table->timestamp('released_at')->nullable()->index();
            $table->timestamps();
        });

        Schema::create('shipments', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('dealer_id')->index();
            $table->unsignedBigInteger('order_id')->index();
            $table->string('waybill_number')->unique();
            $table->string('carrier')->nullable();
            $table->string('status', 32)->default('preparing')->index();
            $table->timestamp('shipped_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('shipments');
        Schema::dropIfExists('stock_reservations');
        Schema::dropIfExists('stock_items');
    }
};
