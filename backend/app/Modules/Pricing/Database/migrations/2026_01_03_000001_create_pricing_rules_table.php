<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pricing_rules', function (Blueprint $table): void {
            $table->id();
            $table->string('code')->unique();
            $table->string('label');
            $table->string('kind', 32)->index();

            // ترتیب و انحصار داده است، نه کد.
            $table->integer('priority')->default(100)->index();
            $table->boolean('exclusive')->default(false);
            $table->boolean('active')->default(true)->index();

            $table->decimal('percent', 6, 3)->nullable();
            $table->unsignedBigInteger('amount_rials')->nullable();

            $table->unsignedBigInteger('dealer_id')->nullable()->index();
            $table->string('dealer_tier')->nullable()->index();
            $table->unsignedBigInteger('product_id')->nullable()->index();
            $table->string('product_group')->nullable()->index();
            $table->string('payment_term', 32)->nullable();
            $table->unsignedInteger('min_quantity')->nullable();
            $table->boolean('requires_code')->default(false);

            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pricing_rules');
    }
};
