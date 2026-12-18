<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Custom Roles & Permissions table
        Schema::create('custom_roles', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('description')->nullable();
            $table->longText('permissions')->nullable(); // JSON string
            $table->timestamps();
        });

        // Staff Invitations table
        Schema::create('staff_invitations', function (Blueprint $table) {
            $table->id();
            $table->string('email')->unique();
            $table->string('role')->default('staff');
            $table->string('token')->unique();
            $table->string('status')->default('pending'); // pending | accepted | expired
            $table->timestamp('expires_at');
            $table->timestamps();
        });

        // Audit Logs table
        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('user_name')->default('System');
            $table->string('module'); // Products, Orders, Settings, Users, etc.
            $table->string('action'); // Created, Updated, Deleted, Refunded, Suspended
            $table->text('details')->nullable();
            $table->string('ip_address')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('staff_invitations');
        Schema::dropIfExists('custom_roles');
    }
};
