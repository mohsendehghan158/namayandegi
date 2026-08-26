<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('dealers', function (Blueprint $table): void {
            $table->id();
            $table->string('code')->unique();
            $table->string('name');
            $table->string('legal_type', 32)->default('legal');
            $table->string('tier', 32)->default('bronze')->index();
            $table->string('status', 32)->default('active')->index();
            $table->string('province')->nullable();
            $table->string('sales_rep')->nullable();
            $table->string('national_id', 32)->nullable();
            $table->string('economic_code', 32)->nullable();
            $table->string('phone', 32)->nullable();
            $table->string('email')->nullable();
            $table->date('joined_at')->nullable();
            $table->timestamps();
        });

        Schema::create('dealer_applications', function (Blueprint $table): void {
            $table->id();
            $table->string('applicant_name');
            $table->string('phone', 32);
            $table->string('email')->nullable();
            $table->string('province')->nullable();
            $table->string('stage', 32)->default('received')->index();
            $table->text('notes')->nullable();
            $table->json('documents')->nullable();
            $table->unsignedBigInteger('approved_dealer_id')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('dealer_applications');
        Schema::dropIfExists('dealers');
    }
};
