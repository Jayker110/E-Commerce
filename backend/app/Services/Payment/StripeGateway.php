<?php

namespace App\Services\Payment;

use App\Models\AuditLog;
use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Models\SiteSetting;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Stripe\Exception\SignatureVerificationException;
use Stripe\StripeClient;
use Stripe\Webhook;

class StripeGateway implements PaymentGatewayInterface
{
    protected ?StripeClient $stripe = null;
    protected string $secretKey;
    protected string $publishableKey;
    protected string $webhookSecret;
    protected bool $isTestMode;

    public function __construct()
    {
        // Check dynamic database settings first, fallback to config/env
        $dbSecret = SiteSetting::where('key', 'stripe_secret_key')->value('value');
        $dbPub = SiteSetting::where('key', 'stripe_publishable_key')->value('value');
        $dbWebhook = SiteSetting::where('key', 'stripe_webhook_secret')->value('value');

        $this->secretKey = $dbSecret ?: config('payment.gateways.stripe.secret_key', '');
        $this->publishableKey = $dbPub ?: config('payment.gateways.stripe.publishable_key', '');
        $this->webhookSecret = $dbWebhook ?: config('payment.gateways.stripe.webhook_secret', '');
        $this->isTestMode = config('payment.test_mode', true);

        if (!empty($this->secretKey) && !str_starts_with($this->secretKey, 'sk_test_sample')) {
            $this->stripe = new StripeClient($this->secretKey);
        }
    }

    /**
     * Create a Stripe PaymentIntent for the given order.
     */
    public function createPaymentSession(Order $order, array $options = []): array
    {
        $amountCents = (int) round((float) $order->total * 100);

        // Fallback for demo / development without live Stripe API keys
        if (!$this->stripe) {
            $simulatedIntentId = 'pi_sim_' . bin2hex(random_bytes(12));
            $clientSecret = $simulatedIntentId . '_secret_' . bin2hex(random_bytes(10));

            $transaction = PaymentTransaction::create([
                'order_id' => $order->id,
                'user_id' => $order->user_id,
                'gateway' => PaymentTransaction::GATEWAY_STRIPE,
                'transaction_type' => 'charge',
                'transaction_reference' => $simulatedIntentId,
                'amount' => $order->total,
                'currency' => 'USD',
                'status' => PaymentTransaction::STATUS_PENDING,
                'payment_method_type' => 'card',
                'metadata' => [
                    'mode' => 'sandbox_simulated',
                    'invoice_number' => $order->invoice_number,
                ],
            ]);

            return [
                'client_secret' => $clientSecret,
                'payment_intent_id' => $simulatedIntentId,
                'publishable_key' => $this->publishableKey,
                'amount' => (float) $order->total,
                'currency' => 'usd',
                'sandbox_mode' => true,
            ];
        }

        try {
            $intent = $this->stripe->paymentIntents->create([
                'amount' => $amountCents,
                'currency' => 'usd',
                'description' => "Order #{$order->id} - Invoice {$order->invoice_number}",
                'metadata' => [
                    'order_id' => (string) $order->id,
                    'invoice_number' => (string) $order->invoice_number,
                    'customer_email' => (string) $order->effective_customer_email,
                ],
                'automatic_payment_methods' => [
                    'enabled' => true,
                ],
            ]);

            PaymentTransaction::create([
                'order_id' => $order->id,
                'user_id' => $order->user_id,
                'gateway' => PaymentTransaction::GATEWAY_STRIPE,
                'transaction_type' => 'charge',
                'transaction_reference' => $intent->id,
                'amount' => $order->total,
                'currency' => 'USD',
                'status' => PaymentTransaction::STATUS_PENDING,
                'payment_method_type' => 'card',
                'metadata' => [
                    'stripe_client_secret' => $intent->client_secret,
                ],
                'gateway_response' => [
                    'id' => $intent->id,
                    'status' => $intent->status,
                ],
            ]);

            return [
                'client_secret' => $intent->client_secret,
                'payment_intent_id' => $intent->id,
                'publishable_key' => $this->publishableKey,
                'amount' => (float) $order->total,
                'currency' => 'usd',
                'sandbox_mode' => $this->isTestMode,
            ];
        } catch (\Throwable $e) {
            Log::error('Stripe PaymentIntent creation failed: ' . $e->getMessage(), [
                'order_id' => $order->id,
                'exception' => $e,
            ]);

            throw new \RuntimeException('Stripe payment initialization error: ' . $e->getMessage());
        }
    }

    /**
     * Verify payment status using Stripe API.
     */
    public function verifyPayment(Order $order, array $payload = []): array
    {
        $intentId = $payload['payment_intent_id'] ?? null;

        if (!$intentId) {
            $txn = PaymentTransaction::where('order_id', $order->id)
                ->where('gateway', PaymentTransaction::GATEWAY_STRIPE)
                ->latest()
                ->first();
            $intentId = $txn?->transaction_reference;
        }

        if (!$intentId) {
            return ['status' => 'failed', 'message' => 'No transaction reference found for this order.'];
        }

        // Handle simulated sandbox
        if (!$this->stripe || str_starts_with($intentId, 'pi_sim_')) {
            $order->markAsPaid($intentId, 'stripe');
            
            PaymentTransaction::where('transaction_reference', $intentId)->update([
                'status' => PaymentTransaction::STATUS_SUCCEEDED,
                'card_brand' => 'visa',
                'card_last4' => '4242',
            ]);

            AuditLog::log(
                'Payments',
                'Stripe Payment Succeeded (Sandbox)',
                "Card payment confirmed for Order #{$order->id} ({$order->invoice_number}). Reference: {$intentId}"
            );

            return [
                'status' => 'paid',
                'order' => $order->fresh(['items.product', 'transactions']),
                'transaction_reference' => $intentId,
            ];
        }

        try {
            $intent = $this->stripe->paymentIntents->retrieve($intentId, [
                'expand' => ['latest_charge'],
            ]);

            if ($intent->status === 'succeeded') {
                $order->markAsPaid($intent->id, 'stripe');

                $cardBrand = null;
                $cardLast4 = null;
                if ($intent->latest_charge && isset($intent->latest_charge->payment_method_details->card)) {
                    $card = $intent->latest_charge->payment_method_details->card;
                    $cardBrand = $card->brand ?? null;
                    $cardLast4 = $card->last4 ?? null;
                }

                PaymentTransaction::updateOrCreate(
                    ['transaction_reference' => $intent->id],
                    [
                        'order_id' => $order->id,
                        'user_id' => $order->user_id,
                        'gateway' => PaymentTransaction::GATEWAY_STRIPE,
                        'transaction_type' => 'charge',
                        'amount' => (float) ($intent->amount / 100),
                        'currency' => strtoupper($intent->currency),
                        'status' => PaymentTransaction::STATUS_SUCCEEDED,
                        'card_brand' => $cardBrand,
                        'card_last4' => $cardLast4,
                        'gateway_response' => [
                            'id' => $intent->id,
                            'status' => $intent->status,
                            'amount_received' => $intent->amount_received,
                        ],
                    ]
                );

                AuditLog::log(
                    'Payments',
                    'Stripe Payment Verified',
                    "Stripe Card payment succeeded for Order #{$order->id} ({$order->invoice_number}). Charge: {$intent->id}"
                );

                return [
                    'status' => 'paid',
                    'order' => $order->fresh(['items.product', 'transactions']),
                    'transaction_reference' => $intent->id,
                ];
            }

            return [
                'status' => $intent->status,
                'message' => "Payment is currently {$intent->status}.",
            ];
        } catch (\Throwable $e) {
            Log::error('Stripe verifyPayment failed: ' . $e->getMessage());
            return ['status' => 'error', 'message' => $e->getMessage()];
        }
    }

    /**
     * Issue refund via Stripe API.
     */
    public function processRefund(Order $order, float $amount, ?string $reason = null): array
    {
        $txn = PaymentTransaction::where('order_id', $order->id)
            ->where('gateway', PaymentTransaction::GATEWAY_STRIPE)
            ->where('status', PaymentTransaction::STATUS_SUCCEEDED)
            ->latest()
            ->first();

        if (!$this->stripe || !$txn || str_starts_with($txn->transaction_reference, 'pi_sim_')) {
            $refundRef = 're_sim_' . bin2hex(random_bytes(10));
            PaymentTransaction::create([
                'order_id' => $order->id,
                'user_id' => $order->user_id,
                'gateway' => PaymentTransaction::GATEWAY_STRIPE,
                'transaction_type' => 'refund',
                'transaction_reference' => $refundRef,
                'amount' => $amount,
                'currency' => $order->currency ?: 'USD',
                'status' => PaymentTransaction::STATUS_REFUNDED,
                'metadata' => ['reason' => $reason],
            ]);

            return ['success' => true, 'refund_id' => $refundRef, 'amount' => $amount];
        }

        try {
            $refund = $this->stripe->refunds->create([
                'payment_intent' => $txn->transaction_reference,
                'amount' => (int) round($amount * 100),
                'reason' => 'requested_by_customer',
                'metadata' => [
                    'order_id' => (string) $order->id,
                    'reason_notes' => (string) $reason,
                ],
            ]);

            PaymentTransaction::create([
                'order_id' => $order->id,
                'user_id' => $order->user_id,
                'gateway' => PaymentTransaction::GATEWAY_STRIPE,
                'transaction_type' => 'refund',
                'transaction_reference' => $refund->id,
                'amount' => $amount,
                'currency' => strtoupper($refund->currency),
                'status' => PaymentTransaction::STATUS_REFUNDED,
                'metadata' => ['reason' => $reason],
                'gateway_response' => ['id' => $refund->id, 'status' => $refund->status],
            ]);

            return ['success' => true, 'refund_id' => $refund->id, 'amount' => $amount];
        } catch (\Throwable $e) {
            Log::error('Stripe processRefund failed: ' . $e->getMessage());
            throw new \RuntimeException('Stripe refund failed: ' . $e->getMessage());
        }
    }

    /**
     * Handle incoming Stripe webhook events.
     */
    public function handleWebhook(Request $request): JsonResponse
    {
        $payload = $request->getContent();
        $sigHeader = $request->header('Stripe-Signature');

        $event = null;

        if (!empty($this->webhookSecret) && $sigHeader) {
            try {
                $event = Webhook::constructEvent($payload, $sigHeader, $this->webhookSecret);
            } catch (SignatureVerificationException $e) {
                Log::warning('Stripe webhook invalid signature: ' . $e->getMessage());
                return response()->json(['error' => 'Invalid webhook signature'], 400);
            } catch (\UnexpectedValueException $e) {
                return response()->json(['error' => 'Invalid webhook payload'], 400);
            }
        } else {
            // Fallback for development / unverified testing
            $event = json_decode($payload, false);
        }

        if (!$event || !isset($event->type)) {
            return response()->json(['error' => 'Invalid event structure'], 400);
        }

        Log::info("Received Stripe Webhook: {$event->type}");

        switch ($event->type) {
            case 'payment_intent.succeeded':
                $intent = $event->data->object;
                $orderId = $intent->metadata->order_id ?? null;
                $order = $orderId ? Order::find($orderId) : null;

                if ($order && !$order->isPaid()) {
                    $order->markAsPaid($intent->id, 'stripe');

                    PaymentTransaction::updateOrCreate(
                        ['transaction_reference' => $intent->id],
                        [
                            'order_id' => $order->id,
                            'user_id' => $order->user_id,
                            'gateway' => PaymentTransaction::GATEWAY_STRIPE,
                            'transaction_type' => 'charge',
                            'amount' => (float) ($intent->amount / 100),
                            'currency' => strtoupper($intent->currency),
                            'status' => PaymentTransaction::STATUS_SUCCEEDED,
                            'gateway_response' => (array) $intent,
                        ]
                    );

                    AuditLog::log(
                        'Payments',
                        'Stripe Webhook Payment Succeeded',
                        "Order #{$order->id} marked paid via Stripe webhook (Intent: {$intent->id})."
                    );
                }
                break;

            case 'payment_intent.payment_failed':
                $intent = $event->data->object;
                $orderId = $intent->metadata->order_id ?? null;
                if ($orderId) {
                    PaymentTransaction::updateOrCreate(
                        ['transaction_reference' => $intent->id],
                        [
                            'order_id' => $orderId,
                            'gateway' => PaymentTransaction::GATEWAY_STRIPE,
                            'status' => PaymentTransaction::STATUS_FAILED,
                            'error_message' => $intent->last_payment_error->message ?? 'Payment failed',
                            'gateway_response' => (array) $intent,
                        ]
                    );
                }
                break;

            case 'charge.refunded':
                $charge = $event->data->object;
                Log::info("Charge refunded webhook handled: {$charge->id}");
                break;
        }

        return response()->json(['status' => 'success']);
    }
}
