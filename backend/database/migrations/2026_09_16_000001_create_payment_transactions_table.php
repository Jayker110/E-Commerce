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
        Schema::create('payment_transactions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('gateway'); // stripe, khqr, cod
            $table->string('transaction_type')->default('charge'); // charge, refund, capture, authorization
            $table->string('transaction_reference')->nullable()->index(); // Stripe PaymentIntent ID, Bakong MD5/hash, Charge ID
            $table->decimal('amount', 12, 2);
            $table->string('currency', 10)->default('USD');
            $table->decimal('amount_khr', 14, 2)->nullable();
            $table->decimal('fee', 10, 2)->default(0.00);
            $table->string('status')->default('pending'); // pending, requires_action, succeeded, failed, refunded, cancelled
            $table->string('payment_method_type')->nullable(); // card, bakong_khqr, cod
            $table->string('card_brand')->nullable(); // visa, mastercard, etc.
            $table->string('card_last4')->nullable(); // 4242
            $table->text('error_message')->nullable();
            $table->json('metadata')->nullable();
            $table->json('gateway_response')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('payment_transactions');
    }
};
