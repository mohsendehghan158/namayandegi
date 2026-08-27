<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('notification_deliveries', function (Blueprint $table): void {
            $table->id();
            $table->unsignedBigInteger('dealer_id')->index();
            $table->string('event', 64)->index();
            $table->string('channel', 32)->index();
            $table->string('subject');
            $table->text('body');
            $table->string('status', 32)->default('queued')->index();
            $table->string('reference')->nullable();
            $table->text('error')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
        });

        // بخشنامه‌ها: اعلان همگانی، جدا از تحویل‌های شخصی.
        Schema::create('notices', function (Blueprint $table): void {
            $table->id();
            $table->string('title');
            $table->text('body');
            $table->string('audience', 32)->default('all')->index();
            $table->boolean('pinned')->default(false);
            $table->timestamp('published_at')->nullable()->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('notices');
        Schema::dropIfExists('notification_deliveries');
    }
};
