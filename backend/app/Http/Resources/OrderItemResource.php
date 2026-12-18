<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderItemResource extends JsonResource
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
            'order_id' => $this->order_id,
            'product_id' => $this->product_id,
            'product' => new ProductResource($this->whenLoaded('product')),
            'product_name' => $this->product ? $this->product->name : 'Unknown Product',
            'product_image' => $this->product ? $this->product->image_url : null,
            'quantity' => (int) $this->quantity,
            'price' => (float) $this->price,
            'price_formatted' => '$' . number_format((float) $this->price, 2),
            'subtotal' => (float) ($this->price * $this->quantity),
            'subtotal_formatted' => '$' . number_format((float) ($this->price * $this->quantity), 2),
        ];
    }
}
