<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            if (!Schema::hasColumn('orders', 'invoice_number')) {
                $table->string('invoice_number')->nullable();
                $table->string('payment_method')->default('khqr'); // khqr | card | cod
                $table->string('payment_status')->default('unpaid'); // unpaid | paid | refunded
                $table->string('currency')->default('USD'); // USD | KHR
                $table->decimal('amount_khr', 14, 2)->nullable();
                $table->text('khqr_string')->nullable();
                $table->string('khqr_md5')->nullable();
                $table->timestamp('paid_at')->nullable();
                $table->string('customer_name')->nullable();
                $table->string('customer_email')->nullable();
                $table->string('customer_phone')->nullable();
                $table->text('shipping_address')->nullable();
                $table->decimal('discount_amount', 10, 2)->default(0.00);
                $table->string('discount_code')->nullable();
            }
        });

        // Populate any existing orders with invoice numbers
        $orders = DB::table('orders')->get();
        foreach ($orders as $order) {
            $inv = sprintf('INV-%s-%05d', date('Y'), $order->id);
            $khr = (float) $order->total * 4100;
            DB::table('orders')->where('id', $order->id)->update([
                'invoice_number' => $inv,
                'amount_khr' => $khr,
                'payment_method' => 'khqr',
                'payment_status' => $order->status === 'completed' || $order->status === 'processing' || $order->status === 'shipped' ? 'paid' : 'unpaid',
                'paid_at' => $order->status !== 'pending' && $order->status !== 'cancelled' ? now() : null,
            ]);
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('orders', function (Blueprint $table) {
            $table->dropColumn([
                'invoice_number',
                'payment_method',
                'payment_status',
                'currency',
                'amount_khr',
                'khqr_string',
                'khqr_md5',
                'paid_at',
                'customer_name',
                'customer_email',
                'customer_phone',
                'shipping_address',
                'discount_amount',
                'discount_code',
            ]);
        });
    }
};
