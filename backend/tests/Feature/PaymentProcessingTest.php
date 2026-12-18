<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\PaymentTransaction;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PaymentProcessingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
    }

    public function test_card_checkout_initializes_stripe_session(): void
    {
        $product = Product::first() ?? Product::create([
            'name' => 'Test Gaming Headphones',
            'slug' => 'test-gaming-headphones-' . uniqid(),
            'description' => 'Test headset',
            'price' => 199.99,
            'stock' => 20,
            'category' => 'Audio',
            'sku' => 'SKU-' . rand(1000, 9999),
        ]);

        $response = $this->postJson('/api/orders/checkout', [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1],
            ],
            'customer_name' => 'Alice Test',
            'customer_email' => 'alice@example.com',
            'customer_phone' => '+85512345678',
            'shipping_address' => 'St 2004, Phnom Penh',
            'payment_method' => 'card',
        ]);

        $response->assertStatus(201);
        $response->assertJsonStructure([
            'message',
            'order' => ['id', 'invoice_number', 'payment_method', 'total'],
            'stripe' => ['client_secret', 'payment_intent_id'],
        ]);

        $orderId = $response->json('order.id');
        $this->assertDatabaseHas('orders', [
            'id' => $orderId,
            'payment_method' => 'card',
            'payment_status' => 'unpaid',
        ]);

        $this->assertDatabaseHas('payment_transactions', [
            'order_id' => $orderId,
            'gateway' => 'stripe',
            'status' => 'pending',
        ]);
    }

    public function test_khqr_checkout_generates_emvco_payload(): void
    {
        $product = Product::first() ?? Product::create([
            'name' => 'Test Keyboard',
            'slug' => 'test-keyboard-' . uniqid(),
            'description' => 'Mechanical keyboard',
            'price' => 99.00,
            'stock' => 10,
            'category' => 'Keyboards',
            'sku' => 'SKU-' . rand(1000, 9999),
        ]);

        $response = $this->postJson('/api/orders/checkout', [
            'items' => [
                ['product_id' => $product->id, 'quantity' => 1],
            ],
            'customer_name' => 'Bob Test',
            'customer_email' => 'bob@example.com',
            'shipping_address' => 'Tuol Kork, Phnom Penh',
            'payment_method' => 'khqr',
        ]);

        $response->assertStatus(201);
        $response->assertJsonStructure([
            'order',
            'khqr' => ['khqr_string', 'md5', 'amount_usd', 'amount_khr'],
        ]);
    }

    public function test_verify_payment_marks_order_as_paid(): void
    {
        $product = Product::first();
        $order = Order::create([
            'status' => Order::STATUS_PENDING,
            'total' => 150.00,
            'payment_method' => 'card',
            'payment_status' => 'unpaid',
            'currency' => 'USD',
            'customer_name' => 'Charlie Test',
            'customer_email' => 'charlie@example.com',
            'shipping_address' => 'BKK1, Phnom Penh',
        ]);

        $response = $this->postJson("/api/orders/{$order->id}/verify-payment", [
            'payment_intent_id' => 'pi_sim_test123',
        ]);

        $response->assertStatus(200);
        $this->assertEquals('paid', $response->json('status'));

        $this->assertDatabaseHas('orders', [
            'id' => $order->id,
            'payment_status' => 'paid',
            'status' => Order::STATUS_PROCESSING,
        ]);
    }

    public function test_payment_status_polling_endpoint(): void
    {
        $order = Order::create([
            'status' => Order::STATUS_PENDING,
            'total' => 89.00,
            'payment_method' => 'khqr',
            'payment_status' => 'unpaid',
            'currency' => 'USD',
            'customer_name' => 'David Poller',
            'customer_email' => 'david@example.com',
            'shipping_address' => 'Sensok, Phnom Penh',
        ]);

        $response = $this->getJson("/api/orders/{$order->id}/payment-status");

        $response->assertStatus(200);
        $response->assertJson([
            'order_id' => $order->id,
            'payment_status' => 'unpaid',
            'is_paid' => false,
        ]);
    }

    public function test_stripe_webhook_succeeded_marks_order_paid(): void
    {
        $order = Order::create([
            'status' => Order::STATUS_PENDING,
            'total' => 250.00,
            'payment_method' => 'card',
            'payment_status' => 'unpaid',
            'currency' => 'USD',
            'customer_name' => 'Eve Webhook',
            'customer_email' => 'eve@example.com',
            'shipping_address' => 'St 51, Phnom Penh',
        ]);

        $payload = [
            'id' => 'evt_test_123',
            'type' => 'payment_intent.succeeded',
            'data' => [
                'object' => [
                    'id' => 'pi_test_webhook_' . uniqid(),
                    'amount' => 25000,
                    'currency' => 'usd',
                    'status' => 'succeeded',
                    'metadata' => [
                        'order_id' => (string) $order->id,
                    ],
                ],
            ],
        ];

        $response = $this->postJson('/api/webhooks/stripe', $payload);

        $response->assertStatus(200);
        $this->assertEquals('paid', $order->fresh()->payment_status);
    }
}
