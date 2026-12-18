<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'user_id' => $this->user_id,
            'customer_name' => $this->user ? $this->user->name : 'Guest/Deleted User',
            'customer_email' => $this->user ? $this->user->email : '',
            'status' => $this->status,
            'total' => (float) $this->total,
            'total_formatted' => '$' . number_format((float) $this->total, 2),
            'items_count' => $this->items ? $this->items->count() : 0,
            'items' => OrderItemResource::collection($this->whenLoaded('items')),
            'created_at' => $this->created_at?->toIso8601String(),
            'created_at_formatted' => $this->created_at?->format('M d, Y h:i A'),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
