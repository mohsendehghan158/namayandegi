<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // فقط نوشتنی: نه updated_at، نه هیچ مسیری برای ویرایش.
        Schema::create('audit_logs', function (Blueprint $table): void {
            $table->id();
            $table->string('action', 64)->index();
            $table->string('subject_type', 64)->index();
            $table->string('subject_id', 64)->index();
            $table->unsignedBigInteger('actor_user_id')->nullable()->index();
            $table->text('reason')->nullable();
            $table->json('meta')->nullable();
            $table->string('ip_address', 45)->nullable();
            $table->timestamp('created_at')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
    }
};
