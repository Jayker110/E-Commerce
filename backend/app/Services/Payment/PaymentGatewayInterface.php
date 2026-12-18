<?php

namespace App\Services\Payment;

use App\Models\Order;
use App\Models\PaymentTransaction;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

interface PaymentGatewayInterface
{
    /**
     * Initialize payment intent / session / QR code for the order.
     */
    public function createPaymentSession(Order $order, array $options = []): array;

    /**
     * Check / verify payment status with gateway.
     */
    public function verifyPayment(Order $order, array $payload = []): array;

    /**
     * Process a partial or full refund through the gateway.
     */
    public function processRefund(Order $order, float $amount, ?string $reason = null): array;

    /**
     * Handle incoming gateway webhook notification.
     */
    public function handleWebhook(Request $request): JsonResponse;
}
