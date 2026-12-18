<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class StaffProductController extends Controller
{
    /**
     * Get inventory product list for staff.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Product::query();

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        if ($request->boolean('low_stock')) {
            $query->where('stock', '<', 5);
        }

        $sort = $request->input('sort', 'stock_asc');
        match ($sort) {
            'stock_asc' => $query->orderBy('stock', 'asc'),
            'stock_desc' => $query->orderBy('stock', 'desc'),
            'price_asc' => $query->orderBy('price', 'asc'),
            'price_desc' => $query->orderBy('price', 'desc'),
            default => $query->orderBy('name', 'asc'),
        };

        $products = $query->paginate((int) $request->input('per_page', 25));

        return ProductResource::collection($products);
    }

    /**
     * Update stock only (staff level).
     */
    public function updateStock(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'stock' => ['required', 'integer', 'min:0'],
        ]);

        $product = Product::findOrFail($id);
        $product->stock = $validated['stock'];
        $product->save();

        return response()->json([
            'message' => "Stock updated for '{$product->name}'",
            'product' => new ProductResource($product),
        ]);
    }
}
