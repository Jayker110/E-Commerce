<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Discount;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\SiteSetting;
use App\Services\KhqrService;
use App\Services\Payment\PaymentGatewayManager;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PublicCheckoutController extends Controller
{
    protected PaymentGatewayManager $paymentManager;

    public function __construct(PaymentGatewayManager $paymentManager)
    {
        $this->paymentManager = $paymentManager;
    }

    /**
     * Validate a promo code against cart subtotal.
     */
    public function validateDiscount(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string'],
            'subtotal' => ['required', 'numeric', 'min:0'],
        ]);

        $code = strtoupper(trim($validated['code']));
        $subtotal = (float) $validated['subtotal'];

        $discount = Discount::where('code', $code)
                            ->where('status', 'active')
                            ->first();

        if (!$discount) {
            return response()->json(['valid' => false, 'message' => 'Invalid or inactive promo code.'], 422);
        }

        if ($discount->starts_at && now()->lt($discount->starts_at)) {
            return response()->json(['valid' => false, 'message' => 'This promo code campaign has not started yet.'], 422);
        }

        if ($discount->expires_at && now()->gt($discount->expires_at)) {
            return response()->json(['valid' => false, 'message' => 'This promo code has expired.'], 422);
        }

        if ($discount->usage_limit && $discount->used_count >= $discount->usage_limit) {
            return response()->json(['valid' => false, 'message' => 'This promo code has reached its maximum usage limit.'], 422);
        }

        if ($subtotal < (float) $discount->min_spend) {
            return response()->json([
                'valid' => false,
                'message' => "Minimum spend of \${$discount->min_spend} required to use this code.",
            ], 422);
        }

        $discountAmount = $discount->type === 'percentage'
            ? round(($subtotal * (float) $discount->value) / 100, 2)
            : min($subtotal, (float) $discount->value);

        return response()->json([
            'valid' => true,
            'code' => $discount->code,
            'description' => $discount->description,
            'type' => $discount->type,
            'value' => (float) $discount->value,
            'discount_amount' => $discountAmount,
            'new_total' => max(0, $subtotal - $discountAmount),
        ]);
    }

    /**
     * Process checkout, create Order and initialize payment gateway session.
     */
    public function checkout(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1'],
            'items.*.product_id' => ['required', 'exists:products,id'],
            'items.*.quantity' => ['required', 'integer', 'min:1'],
            'customer_name' => ['required', 'string', 'max:255'],
            'customer_email' => ['required', 'email', 'max:255'],
            'customer_phone' => ['nullable', 'string', 'max:50'],
            'shipping_address' => ['required', 'string'],
            'payment_method' => ['required', 'in:khqr,card,cod'],
            'discount_code' => ['nullable', 'string'],
        ]);

        $user = auth('sanctum')->user();
        if (!$user && !empty($validated['customer_email'])) {
            $user = \App\Models\User::where('email', $validated['customer_email'])->first();
        }

        // 1. Calculate items subtotal and verify stock
        $subtotal = 0;
        $orderItemsData = [];

        foreach ($validated['items'] as $itemReq) {
            $product = Product::findOrFail($itemReq['product_id']);
            $qty = $itemReq['quantity'];
            $price = (float) $product->price;
            $itemSubtotal = $price * $qty;
            $subtotal += $itemSubtotal;

            $orderItemsData[] = [
                'product' => $product,
                'quantity' => $qty,
                'price' => $price,
            ];
        }

        // 2. Process discount if supplied
        $discountAmount = 0;
        $appliedDiscountCode = null;

        if (!empty($validated['discount_code'])) {
            $code = strtoupper(trim($validated['discount_code']));
            $discount = Discount::where('code', $code)->where('status', 'active')->first();
            if ($discount && $subtotal >= (float) $discount->min_spend) {
                $discountAmount = $discount->type === 'percentage'
                    ? round(($subtotal * (float) $discount->value) / 100, 2)
                    : min($subtotal, (float) $discount->value);
                $appliedDiscountCode = $discount->code;
                $discount->increment('used_count');
            }
        }

        $finalTotal = max(0, $subtotal - $discountAmount);
        $amountKhr = round($finalTotal * KhqrService::KHR_RATE);

        // 3. Create Order
        $order = DB::transaction(function () use (
            $user,
            $validated,
            $finalTotal,
            $amountKhr,
            $discountAmount,
            $appliedDiscountCode,
            $orderItemsData
        ) {
            $order = Order::create([
                'user_id' => $user?->id,
                'status' => Order::STATUS_PENDING,
                'total' => $finalTotal,
                'payment_method' => $validated['payment_method'],
                'payment_status' => 'unpaid',
                'currency' => 'USD',
                'amount_khr' => $amountKhr,
                'customer_name' => $validated['customer_name'],
                'customer_email' => $validated['customer_email'],
                'customer_phone' => $validated['customer_phone'] ?? null,
                'shipping_address' => $validated['shipping_address'],
                'discount_amount' => $discountAmount,
                'discount_code' => $appliedDiscountCode,
            ]);

            // Assign unique invoice number
            $invoiceNumber = sprintf('INV-%s-%05d', date('Y'), $order->id);
            $order->invoice_number = $invoiceNumber;
            $order->save();

            // Create line items and decrement stock
            foreach ($orderItemsData as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item['product']->id,
                    'quantity' => $item['quantity'],
                    'price' => $item['price'],
                ]);

                // Decrement stock
                $item['product']->decrement('stock', $item['quantity']);
            }

            return $order;
        });

        // 4. Initialize Payment Session via Gateway Manager
        $paymentData = $this->paymentManager->createPaymentSession($order);

        $order->load(['items.product', 'user', 'transactions']);

        AuditLog::log(
            'Orders',
            'Order Placed',
            "Order #{$order->id} ({$order->invoice_number}) placed by {$order->customer_email} for \${$order->total} via {$order->payment_method}."
        );

        return response()->json([
            'message' => 'Order placed successfully!',
            'order' => $order,
            'invoice_number' => $order->invoice_number,
            'payment_method' => $order->payment_method,
            'payment' => $paymentData,
            'khqr' => $order->payment_method === 'khqr' ? $paymentData : null,
            'stripe' => $order->payment_method === 'card' ? $paymentData : null,
        ], 201);
    }

    /**
     * Create or retrieve Stripe PaymentIntent for an order.
     */
    public function createPaymentIntent(Request $request, int $id): JsonResponse
    {
        $order = Order::findOrFail($id);
        $paymentData = $this->paymentManager->driver('stripe')->createPaymentSession($order);

        return response()->json([
            'order_id' => $order->id,
            'invoice_number' => $order->invoice_number,
            'stripe' => $paymentData,
        ]);
    }

    /**
     * Unified payment verification endpoint.
     */
    public function verifyPayment(Request $request, int $id): JsonResponse
    {
        $order = Order::with(['items.product', 'transactions'])->findOrFail($id);
        $payload = $request->all();

        $result = $this->paymentManager->verifyPayment($order, $payload);

        return response()->json($result);
    }

    /**
     * Verify KHQR payment completion (backwards-compatible alias).
     */
    public function verifyKhqrPayment(Request $request, int $id): JsonResponse
    {
        $order = Order::with(['items.product', 'transactions'])->findOrFail($id);
        $result = $this->paymentManager->driver('khqr')->verifyPayment($order, $request->all());

        return response()->json($result);
    }

    /**
     * Check live payment status (for frontend polling).
     */
    public function paymentStatus(int $id): JsonResponse
    {
        $order = Order::with(['items.product', 'transactions'])->findOrFail($id);

        return response()->json([
            'order_id' => $order->id,
            'invoice_number' => $order->invoice_number,
            'payment_status' => $order->payment_status,
            'is_paid' => $order->isPaid(),
            'status' => $order->status,
            'paid_at' => $order->paid_at?->toIso8601String(),
            'order' => $order,
        ]);
    }

    /**
     * Get digital invoice data for an order.
     */
    public function getInvoice(int $id): JsonResponse
    {
        $order = Order::with(['items.product', 'user', 'transactions'])->findOrFail($id);

        $siteName = SiteSetting::where('key', 'site_name')->value('value') ?? 'NovaStore Electronics';
        $logoUrl = SiteSetting::where('key', 'hero_logo')->value('value');

        $invoiceData = [
            'invoice_number' => $order->invoice_number ?: sprintf('INV-%s-%05d', date('Y'), $order->id),
            'order_id' => $order->id,
            'issue_date' => $order->created_at->format('F d, Y'),
            'due_date' => $order->created_at->format('F d, Y'),
            'paid_at' => $order->paid_at ? $order->paid_at->format('F d, Y h:i A') : null,
            'payment_method' => $order->payment_method,
            'payment_status' => $order->payment_status,
            'status' => $order->status,
            'company' => [
                'name' => $siteName,
                'logo_url' => $logoUrl,
                'vat_tin' => 'K009-88271034',
                'address' => 'Floor 12, Exchange Square, St 106, Phnom Penh, Cambodia',
                'email' => 'billing@novastore.io',
                'phone' => '+855 (0) 23 999 888',
                'website' => 'https://novastore.io',
            ],
            'customer' => [
                'name' => $order->effective_customer_name,
                'email' => $order->effective_customer_email,
                'phone' => $order->customer_phone ?: 'N/A',
                'shipping_address' => $order->shipping_address ?: 'Digital Delivery / Store Pickup',
            ],
            'items' => $order->items->map(function ($it) {
                return [
                    'id' => $it->id,
                    'name' => $it->product?->name ?? 'Product Item',
                    'image' => $it->product?->image_url,
                    'quantity' => $it->quantity,
                    'unit_price' => (float) $it->price,
                    'unit_price_formatted' => '$' . number_format($it->price, 2),
                    'subtotal' => (float) ($it->price * $it->quantity),
                    'subtotal_formatted' => '$' . number_format($it->price * $it->quantity, 2),
                ];
            }),
            'financials' => [
                'subtotal' => (float) ($order->total + $order->discount_amount),
                'discount_code' => $order->discount_code,
                'discount_amount' => (float) $order->discount_amount,
                'tax_vat' => 0.00,
                'total_usd' => (float) $order->total,
                'total_usd_formatted' => '$' . number_format($order->total, 2),
                'total_khr' => (float) $order->amount_khr,
                'total_khr_formatted' => '៛' . number_format($order->amount_khr),
            ],
            'transactions' => $order->transactions,
        ];

        return response()->json($invoiceData);
    }
}
