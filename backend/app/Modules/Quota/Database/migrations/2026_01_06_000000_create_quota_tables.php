<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('quota_allocations', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('dealer_id')->index();
            $table->unsignedBigInteger('product_id')->index();
            $table->string('period_key', 16)->index();
            $table->unsignedInteger('allocated_qty')->default(0);
            $table->integer('consumed_qty')->default(0);
            $table->string('behaviour', 32)->default('block');
            $table->timestamps();

            $table->unique(['dealer_id', 'product_id', 'period_key']);
        });

        Schema::create('quota_ledger_entries', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('dealer_id')->index();
            $table->unsignedBigInteger('product_id')->index();
            $table->string('period_key', 16)->index();
            $table->integer('quantity');
            $table->unsignedBigInteger('order_id')->nullable()->index();
            $table->timestamp('created_at')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('quota_ledger_entries');
        Schema::dropIfExists('quota_allocations');
    }
};
