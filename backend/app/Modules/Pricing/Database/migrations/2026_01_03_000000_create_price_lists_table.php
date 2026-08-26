<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('price_lists', function (Blueprint $table): void {
            $table->id();
            $table->string('code')->unique();
            $table->string('name');
            // null یعنی لیست پیش‌فرض؛ مقداردار یعنی مخصوص یک سطح نمایندگی.
            $table->string('dealer_tier')->nullable()->index();
            $table->boolean('active')->default(true)->index();
            $table->timestamp('effective_from')->nullable();
            $table->timestamp('effective_to')->nullable();
            $table->timestamps();
        });

        Schema::create('price_list_items', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('price_list_id')->constrained('price_lists')->cascadeOnDelete();
            // ارجاع بین‌ماژولی: ستون ایندکس‌دار، بدون کلید خارجی به کاتالوگ.
            $table->unsignedBigInteger('product_id')->index();
            $table->unsignedBigInteger('unit_price_rials');
            $table->timestamps();

            $table->unique(['price_list_id', 'product_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('price_list_items');
        Schema::dropIfExists('price_lists');
    }
};
