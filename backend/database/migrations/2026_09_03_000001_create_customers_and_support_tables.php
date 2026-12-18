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
        // Add status and notes to users table if not exists
        if (!Schema::hasColumn('users', 'status')) {
            Schema::table('users', function (Blueprint $table) {
                $table->string('status')->default('active'); // active | suspended
                $table->text('admin_notes')->nullable();
                $table->timestamp('last_login_at')->nullable();
            });
        }

        // Support tickets & RMA Returns table
        Schema::create('support_tickets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->nullable()->constrained('orders')->onDeleteCascade();
            $table->foreignId('user_id')->nullable()->constrained('users')->onDeleteCascade();
            $table->string('customer_name');
            $table->string('customer_email');
            $table->string('type')->default('inquiry'); // inquiry | return_rma | refund
            $table->string('subject');
            $table->text('message');
            $table->string('status')->default('open'); // open | in_progress | resolved | closed
            $table->string('priority')->default('medium'); // low | medium | high | urgent
            $table->decimal('refund_amount', 10, 2)->nullable();
            $table->text('admin_response')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('support_tickets');
        if (Schema::hasColumn('users', 'status')) {
            Schema::table('users', function (Blueprint $table) {
                $table->dropColumn(['status', 'admin_notes', 'last_login_at']);
            });
        }
    }
};
