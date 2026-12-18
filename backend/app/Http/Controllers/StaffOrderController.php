<?php

namespace App\Http\Controllers;

use App\Http\Resources\OrderResource;
use App\Models\Order;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Validation\Rule;

class StaffOrderController extends Controller
{
    /**
     * Get list of orders, filterable by status.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Order::with(['user', 'items.product']);

        if ($status = $request->input('status')) {
            if ($status !== 'all') {
                $query->where('status', $status);
            }
        }

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('id', 'like', "%{$search}%")
                  ->orWhereHas('user', function ($uq) use ($search) {
                      $uq->where('name', 'like', "%{$search}%")
                         ->orWhere('email', 'like', "%{$search}%");
                  });
            });
        }

        $orders = $query->orderBy('created_at', 'desc')
                        ->paginate((int) $request->input('per_page', 15));

        return OrderResource::collection($orders);
    }

    /**
     * Get a single order with items and customer details.
     */
    public function show(int $id): OrderResource
    {
        $order = Order::with(['user', 'items.product'])->findOrFail($id);

        return new OrderResource($order);
    }

    /**
     * Update order status through the fulfillment pipeline.
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(Order::STATUSES)],
        ]);

        $order = Order::with(['user', 'items.product'])->findOrFail($id);
        $order->status = $validated['status'];
        $order->save();

        return response()->json([
            'message' => "Order #{$order->id} status updated to '{$order->status}'",
            'order' => new OrderResource($order),
        ]);
    }
}
