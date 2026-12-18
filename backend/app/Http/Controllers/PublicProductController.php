<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class PublicProductController extends Controller
{
    /**
     * Get paginated active products with search and sorting.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Product::active();

        // Search by name or description
        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Sorting
        $sort = $request->input('sort', 'newest');
        match ($sort) {
            'price_asc' => $query->orderBy('price', 'asc'),
            'price_desc' => $query->orderBy('price', 'desc'),
            'name_asc' => $query->orderBy('name', 'asc'),
            'name_desc' => $query->orderBy('name', 'desc'),
            default => $query->orderBy('created_at', 'desc'),
        };

        $limit = (int) $request->input('limit', 12);
        $products = $query->paginate($limit);

        return ProductResource::collection($products);
    }

    /**
     * Get a single active product by slug.
     */
    public function show(string $slug): ProductResource
    {
        $product = Product::active()->where('slug', $slug)->firstOrFail();

        return new ProductResource($product);
    }
}
