<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('invoices', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('dealer_id')->index();
            $table->unsignedBigInteger('order_id')->nullable()->index();
            $table->string('number')->unique();
            $table->string('uid', 64)->unique();
            $table->bigInteger('net_rials');
            $table->bigInteger('vat_rials');
            $table->bigInteger('gross_rials');
            $table->bigInteger('settled_rials')->default(0);
            $table->timestamp('issued_at')->index();
            $table->timestamp('due_at')->nullable()->index();
            $table->timestamps();
        });

        Schema::create('invoice_lines', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('invoice_id')->constrained('invoices')->cascadeOnDelete();
            $table->unsignedBigInteger('product_id')->index();
            $table->string('sku');
            $table->string('name');
            $table->string('tax_code', 32);
            $table->string('unit', 32);
            $table->unsignedInteger('quantity');
            $table->bigInteger('unit_price_rials');
            $table->bigInteger('discount_rials')->default(0);
            $table->decimal('vat_percent', 5, 2)->default(0);
            $table->timestamps();
        });

        Schema::create('tax_invoice_outbox', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('invoice_id')->unique()->constrained('invoices')->cascadeOnDelete();
            $table->string('uid', 64)->unique();
            $table->string('status', 32)->default('pending')->index();
            $table->json('payload');
            $table->string('reference_id')->nullable()->index();
            $table->unsignedSmallInteger('attempts')->default(0);
            $table->text('last_error')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->timestamp('settled_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tax_invoice_outbox');
        Schema::dropIfExists('invoice_lines');
        Schema::dropIfExists('invoices');
    }
};
