<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('dealer_id')->index();
            $table->bigInteger('amount_rials');
            $table->bigInteger('allocated_rials')->default(0);
            $table->string('method', 32);
            $table->string('reference')->nullable();
            $table->timestamp('received_at')->index();
            $table->timestamps();
        });

        Schema::create('payment_allocations', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('payment_id')->constrained('payments')->cascadeOnDelete();
            $table->unsignedBigInteger('invoice_id')->index();
            $table->bigInteger('amount_rials');
            $table->timestamp('created_at');
        });

        Schema::create('cheques', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('dealer_id')->index();
            $table->string('sayad_id', 16)->unique();
            $table->bigInteger('amount_rials');
            $table->date('due_at')->index();
            $table->string('drawer_name')->nullable();
            $table->string('bank_name')->nullable();
            $table->string('status', 32)->default('registered')->index();
            $table->boolean('blocked')->default(false);
            $table->timestamp('inquired_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cheques');
        Schema::dropIfExists('payment_allocations');
        Schema::dropIfExists('payments');
    }
};
