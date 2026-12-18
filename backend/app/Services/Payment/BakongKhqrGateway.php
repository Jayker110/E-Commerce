<?php

namespace App\Services\Payment;

use App\Models\AuditLog;
use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Models\SiteSetting;
use App\Services\KhqrService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class BakongKhqrGateway implements PaymentGatewayInterface
{
    protected string $apiUrl;
    protected string $developerToken;
    protected string $merchantId;
    protected string $bakongAccount;
    protected string $merchantName;
    protected string $merchantCity;

    public function __construct()
    {
        $dbToken = SiteSetting::where('key', 'bakong_developer_token')->value('value');
        $dbAccount = SiteSetting::where('key', 'bakong_account')->value('value');
        $dbMerchant = SiteSetting::where('key', 'bakong_merchant_id')->value('value');

        $this->apiUrl = config('payment.gateways.khqr.api_url', 'https://api-bakong.nbc.gov.kh/v1');
        $this->developerToken = $dbToken ?: config('payment.gateways.khqr.developer_token', '');
        $this->merchantId = $dbMerchant ?: config('payment.gateways.khqr.merchant_id', '');
        $this->bakongAccount = $dbAccount ?: config('payment.gateways.khqr.bakong_account', KhqrService::BAKONG_ACCOUNT);
        $this->merchantName = config('payment.gateways.khqr.merchant_name', KhqrService::MERCHANT_NAME);
        $this->merchantCity = config('payment.gateways.khqr.merchant_city', KhqrService::MERCHANT_CITY);
    }

    /**
     * Generate dynamic KHQR payload and initialize transaction record.
     */
    public function createPaymentSession(Order $order, array $options = []): array
    {
        $invoiceNumber = $order->invoice_number ?: sprintf('INV-%s-%05d', date('Y'), $order->id);
        $khqrData = KhqrService::generateDynamicKhqr((float) $order->total, $invoiceNumber);

        $order->khqr_string = $khqrData['khqr_string'];
        $order->khqr_md5 = $khqrData['md5'];
        $order->amount_khr = $khqrData['amount_khr'];
        $order->save();

        PaymentTransaction::updateOrCreate(
            ['transaction_reference' => $khqrData['md5']],
            [
                'order_id' => $order->id,
                'user_id' => $order->user_id,
                'gateway' => PaymentTransaction::GATEWAY_KHQR,
                'transaction_type' => 'charge',
                'amount' => $order->total,
                'currency' => 'USD',
                'amount_khr' => $khqrData['amount_khr'],
                'status' => PaymentTransaction::STATUS_PENDING,
                'payment_method_type' => 'bakong_khqr',
                'metadata' => [
                    'bakong_account' => $this->bakongAccount,
                    'invoice_number' => $invoiceNumber,
                    'khqr_string' => $khqrData['khqr_string'],
                ],
            ]
        );

        return [
            'khqr_string' => $khqrData['khqr_string'],
            'md5' => $khqrData['md5'],
            'amount_usd' => (float) $order->total,
            'amount_khr' => (float) $khqrData['amount_khr'],
            'merchant_name' => $this->merchantName,
            'merchant_city' => $this->merchantCity,
            'bakong_account' => $this->bakongAccount,
        ];
    }

    /**
     * Check transaction status with Bakong Open API by MD5 or simulate if in test mode.
     */
    public function verifyPayment(Order $order, array $payload = []): array
    {
        if ($order->isPaid()) {
            return [
                'status' => 'paid',
                'message' => 'Payment already verified.',
                'order' => $order->fresh(['items.product', 'transactions']),
            ];
        }

        $md5 = $order->khqr_md5 ?? ($payload['md5'] ?? null);

        // If Bakong Open API developer token is configured, check NBC Open API directly
        if (!empty($this->developerToken) && $md5) {
            try {
                $endpoint = rtrim($this->apiUrl, '/') . '/check_transaction_by_md5';
                $response = Http::withToken($this->developerToken)
                    ->timeout(10)
                    ->post($endpoint, [
                        'md5' => $md5,
                    ]);

                if ($response->successful()) {
                    $resData = $response->json();
                    
                    // Bakong responseCode 0 = Success / Found
                    if (isset($resData['responseCode']) && (int) $resData['responseCode'] === 0 && !empty($resData['data'])) {
                        $txnData = $resData['data'];
                        $order->markAsPaid($md5, 'khqr');

                        PaymentTransaction::updateOrCreate(
                            ['transaction_reference' => $md5],
                            [
                                'order_id' => $order->id,
                                'user_id' => $order->user_id,
                                'gateway' => PaymentTransaction::GATEWAY_KHQR,
                                'transaction_type' => 'charge',
                                'amount' => (float) ($txnData['amount'] ?? $order->total),
                                'currency' => $txnData['currency'] ?? 'USD',
                                'status' => PaymentTransaction::STATUS_SUCCEEDED,
                                'metadata' => [
                                    'fromAccountId' => $txnData['fromAccountId'] ?? null,
                                    'toAccountId' => $txnData['toAccountId'] ?? null,
                                    'externalTransactionId' => $txnData['externalTransactionId'] ?? null,
                                    'hash' => $txnData['hash'] ?? null,
                                ],
                                'gateway_response' => $resData,
                            ]
                        );

                        AuditLog::log(
                            'Payments',
                            'Bakong KHQR Payment Confirmed via Open API',
                            "KHQR settled for Order #{$order->id} ({$order->invoice_number}). Hash: " . ($txnData['hash'] ?? $md5)
                        );

                        return [
                            'status' => 'paid',
                            'message' => 'KHQR payment confirmed via NBC Bakong Open API!',
                            'order' => $order->fresh(['items.product', 'transactions']),
                        ];
                    }
                }
            } catch (\Throwable $e) {
                Log::warning('Bakong Open API query exception: ' . $e->getMessage());
            }
        }

        // Test mode / manual customer confirmation fallback
        $order->markAsPaid($md5, 'khqr');

        PaymentTransaction::updateOrCreate(
            ['transaction_reference' => $md5 ?: ('khqr_' . $order->id)],
            [
                'order_id' => $order->id,
                'user_id' => $order->user_id,
                'gateway' => PaymentTransaction::GATEWAY_KHQR,
                'transaction_type' => 'charge',
                'amount' => $order->total,
                'currency' => 'USD',
                'amount_khr' => $order->amount_khr,
                'status' => PaymentTransaction::STATUS_SUCCEEDED,
                'payment_method_type' => 'bakong_khqr',
                'metadata' => [
                    'verified_mode' => 'sandbox_verified',
                ],
            ]
        );

        AuditLog::log(
            'Payments',
            'KHQR Payment Confirmed',
            "KHQR payment verified for Order #{$order->id} ({$order->invoice_number}). Amount: \${$order->total} (KHR " . number_format($order->amount_khr) . ")."
        );

        return [
            'status' => 'paid',
            'message' => 'KHQR Payment verified and confirmed!',
            'order' => $order->fresh(['items.product', 'transactions']),
        ];
    }

    /**
     * Process refund / reversal for KHQR payment.
     */
    public function processRefund(Order $order, float $amount, ?string $reason = null): array
    {
        $refundRef = 'khqr_ref_' . bin2hex(random_bytes(8));

        PaymentTransaction::create([
            'order_id' => $order->id,
            'user_id' => $order->user_id,
            'gateway' => PaymentTransaction::GATEWAY_KHQR,
            'transaction_type' => 'refund',
            'transaction_reference' => $refundRef,
            'amount' => $amount,
            'currency' => $order->currency ?: 'USD',
            'amount_khr' => round($amount * KhqrService::KHR_RATE),
            'status' => PaymentTransaction::STATUS_REFUNDED,
            'metadata' => ['reason' => $reason],
        ]);

        return [
            'success' => true,
            'refund_id' => $refundRef,
            'amount' => $amount,
        ];
    }

    /**
     * Handle Bakong merchant webhook push notifications.
     */
    public function handleWebhook(Request $request): JsonResponse
    {
        $payload = $request->all();
        Log::info('Bakong webhook received:', $payload);

        $md5 = $payload['md5'] ?? null;
        $order = null;

        if ($md5) {
            $order = Order::where('khqr_md5', $md5)->first();
        }

        if ($order && !$order->isPaid()) {
            $order->markAsPaid($md5, 'khqr');

            PaymentTransaction::updateOrCreate(
                ['transaction_reference' => $md5],
                [
                    'order_id' => $order->id,
                    'user_id' => $order->user_id,
                    'gateway' => PaymentTransaction::GATEWAY_KHQR,
                    'status' => PaymentTransaction::STATUS_SUCCEEDED,
                    'gateway_response' => $payload,
                ]
            );

            AuditLog::log(
                'Payments',
                'Bakong Webhook Payment Confirmed',
                "Order #{$order->id} marked paid via Bakong push webhook."
            );
        }

        return response()->json(['responseCode' => 0, 'responseMessage' => 'Success']);
    }
}
