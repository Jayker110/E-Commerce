<?php

namespace App\Http\Controllers;

use App\Services\Payment\PaymentGatewayManager;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PaymentWebhookController extends Controller
{
    protected PaymentGatewayManager $paymentManager;

    public function __construct(PaymentGatewayManager $paymentManager)
    {
        $this->paymentManager = $paymentManager;
    }

    /**
     * Stripe Webhook Handler
     */
    public function stripe(Request $request): JsonResponse
    {
        return $this->paymentManager->driver('stripe')->handleWebhook($request);
    }

    /**
     * Bakong Webhook Handler
     */
    public function bakong(Request $request): JsonResponse
    {
        return $this->paymentManager->driver('khqr')->handleWebhook($request);
    }
}
