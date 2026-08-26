<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('products', function (Blueprint $table): void {
            $table->id();
            $table->string('sku')->unique();
            $table->string('name');
            $table->text('description')->nullable();
            $table->string('group_code', 64)->index();
            $table->string('unit', 32)->default('عدد');

            // شناسهٔ کالا/خدمت سامانه مودیان — بدون آن صورتحساب رد می‌شود،
            // پس در سطح دیتابیس هم اجباری است.
            $table->string('tax_code', 32);

            $table->boolean('active')->default(true)->index();
            $table->string('erp_ref', 64)->nullable()->index();
            $table->json('attributes_json')->nullable();
            $table->timestamp('synced_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('products');
    }
};
