<?php

namespace App\Services\Payment;

use App\Models\Order;
use InvalidArgumentException;

class PaymentGatewayManager
{
    /**
     * Cache of resolved driver instances.
     */
    protected array $drivers = [];

    /**
     * Get a payment gateway driver instance by method or default.
     */
    public function driver(?string $name = null): PaymentGatewayInterface
    {
        $name = $name ?: config('payment.default', 'stripe');

        // Normalize payment method names
        $normalized = match (strtolower(trim($name))) {
            'card', 'stripe', 'credit_card' => 'stripe',
            'khqr', 'bakong', 'qr' => 'khqr',
            'cod', 'cash_on_delivery' => 'cod',
            default => throw new InvalidArgumentException("Unsupported payment gateway: {$name}"),
        };

        if (!isset($this->drivers[$normalized])) {
            $this->drivers[$normalized] = $this->createDriver($normalized);
        }

        return $this->drivers[$normalized];
    }

    /**
     * Create the driver instance.
     */
    protected function createDriver(string $driver): PaymentGatewayInterface
    {
        return match ($driver) {
            'stripe' => new StripeGateway(),
            'khqr' => new BakongKhqrGateway(),
            'cod' => new CodGateway(),
            default => throw new InvalidArgumentException("Driver [{$driver}] is not supported."),
        };
    }

    /**
     * Proxy helper for order payment session creation.
     */
    public function createPaymentSession(Order $order, array $options = []): array
    {
        return $this->driver($order->payment_method)->createPaymentSession($order, $options);
    }

    /**
     * Proxy helper for payment verification.
     */
    public function verifyPayment(Order $order, array $payload = []): array
    {
        return $this->driver($order->payment_method)->verifyPayment($order, $payload);
    }

    /**
     * Proxy helper for payment refunds.
     */
    public function processRefund(Order $order, float $amount, ?string $reason = null): array
    {
        return $this->driver($order->payment_method)->processRefund($order, $amount, $reason);
    }
}
