<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('serials', function (Blueprint $table): void {
            $table->id();
            $table->string('serial', 64)->unique();
            $table->unsignedBigInteger('product_id')->index();
            $table->unsignedBigInteger('shipped_to_dealer_id')->nullable()->index();
            $table->date('shipped_at')->nullable();
            $table->unsignedSmallInteger('warranty_months')->default(12);
            $table->timestamps();
        });

        Schema::create('warranty_registrations', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('dealer_id')->index();
            $table->string('serial', 64)->index();
            $table->string('customer_name');
            $table->string('customer_phone', 32);
            $table->date('registered_at');
            $table->date('expires_at')->nullable()->index();
            $table->timestamps();

            $table->unique('serial');
        });

        Schema::create('repair_requests', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('dealer_id')->index();
            $table->string('reference')->unique();
            $table->string('serial', 64)->index();
            $table->text('fault_description');
            $table->string('status', 32)->default('received')->index();
            $table->boolean('under_warranty')->default(true);
            $table->text('resolution')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('repair_requests');
        Schema::dropIfExists('warranty_registrations');
        Schema::dropIfExists('serials');
    }
};
