<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    use HasFactory;

    public const STATUS_PENDING = 'pending';
    public const STATUS_PROCESSING = 'processing';
    public const STATUS_SHIPPED = 'shipped';
    public const STATUS_COMPLETED = 'completed';
    public const STATUS_CANCELLED = 'cancelled';

    public const STATUSES = [
        self::STATUS_PENDING,
        self::STATUS_PROCESSING,
        self::STATUS_SHIPPED,
        self::STATUS_COMPLETED,
        self::STATUS_CANCELLED,
    ];

    public const PAYMENT_KHQR = 'khqr';
    public const PAYMENT_CARD = 'card';
    public const PAYMENT_COD = 'cod';

    protected $fillable = [
        'user_id',
        'invoice_number',
        'status',
        'total',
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
    ];

    protected $casts = [
        'total' => 'decimal:2',
        'amount_khr' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'paid_at' => 'datetime',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function supportTickets(): HasMany
    {
        return $this->hasMany(SupportTicket::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(PaymentTransaction::class);
    }

    public function isPaid(): bool
    {
        return $this->payment_status === 'paid';
    }

    public function markAsPaid(?string $reference = null, ?string $gateway = null): void
    {
        $this->payment_status = 'paid';
        if ($this->status === self::STATUS_PENDING) {
            $this->status = self::STATUS_PROCESSING;
        }
        $this->paid_at = now();
        $this->save();
    }

    public function getEffectiveCustomerNameAttribute(): string
    {
        return $this->customer_name ?: ($this->user?->name ?? 'Guest Shopper');
    }

    public function getEffectiveCustomerEmailAttribute(): string
    {
        return $this->customer_email ?: ($this->user?->email ?? 'shopper@example.com');
    }
}
