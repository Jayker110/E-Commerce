<?php

namespace App\Services\Payment;

use App\Models\AuditLog;
use App\Models\Order;
use App\Models\PaymentTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CodGateway implements PaymentGatewayInterface
{
    public function createPaymentSession(Order $order, array $options = []): array
    {
        PaymentTransaction::create([
            'order_id' => $order->id,
            'user_id' => $order->user_id,
            'gateway' => PaymentTransaction::GATEWAY_COD,
            'transaction_type' => 'charge',
            'transaction_reference' => 'cod_' . $order->id,
            'amount' => $order->total,
            'currency' => $order->currency ?: 'USD',
            'amount_khr' => $order->amount_khr,
            'status' => PaymentTransaction::STATUS_PENDING,
            'payment_method_type' => 'cod',
            'metadata' => [
                'type' => 'cash_on_delivery',
            ],
        ]);

        return [
            'type' => 'cod',
            'order_id' => $order->id,
            'amount' => (float) $order->total,
        ];
    }

    public function verifyPayment(Order $order, array $payload = []): array
    {
        $order->markAsPaid('cod_' . $order->id, 'cod');

        PaymentTransaction::where('order_id', $order->id)
            ->where('gateway', PaymentTransaction::GATEWAY_COD)
            ->update(['status' => PaymentTransaction::STATUS_SUCCEEDED]);

        AuditLog::log(
            'Payments',
            'COD Payment Collected',
            "Cash on delivery collected for Order #{$order->id} ({$order->invoice_number})."
        );

        return [
            'status' => 'paid',
            'order' => $order->fresh(['items.product', 'transactions']),
        ];
    }

    public function processRefund(Order $order, float $amount, ?string $reason = null): array
    {
        $refundRef = 'cod_ref_' . bin2hex(random_bytes(6));

        PaymentTransaction::create([
            'order_id' => $order->id,
            'user_id' => $order->user_id,
            'gateway' => PaymentTransaction::GATEWAY_COD,
            'transaction_type' => 'refund',
            'transaction_reference' => $refundRef,
            'amount' => $amount,
            'currency' => $order->currency ?: 'USD',
            'status' => PaymentTransaction::STATUS_REFUNDED,
            'metadata' => ['reason' => $reason],
        ]);

        return [
            'success' => true,
            'refund_id' => $refundRef,
            'amount' => $amount,
        ];
    }

    public function handleWebhook(Request $request): JsonResponse
    {
        return response()->json(['status' => 'ignored']);
    }
}
