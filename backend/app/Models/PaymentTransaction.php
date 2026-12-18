<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PaymentTransaction extends Model
{
    use HasFactory;

    public const STATUS_PENDING = 'pending';
    public const STATUS_REQUIRES_ACTION = 'requires_action';
    public const STATUS_SUCCEEDED = 'succeeded';
    public const STATUS_FAILED = 'failed';
    public const STATUS_REFUNDED = 'refunded';
    public const STATUS_CANCELLED = 'cancelled';

    public const GATEWAY_STRIPE = 'stripe';
    public const GATEWAY_KHQR = 'khqr';
    public const GATEWAY_COD = 'cod';

    protected $fillable = [
        'order_id',
        'user_id',
        'gateway',
        'transaction_type',
        'transaction_reference',
        'amount',
        'currency',
        'amount_khr',
        'fee',
        'status',
        'payment_method_type',
        'card_brand',
        'card_last4',
        'error_message',
        'metadata',
        'gateway_response',
    ];

    protected $casts = [
        'amount' => 'decimal:2',
        'amount_khr' => 'decimal:2',
        'fee' => 'decimal:2',
        'metadata' => 'array',
        'gateway_response' => 'array',
    ];

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
