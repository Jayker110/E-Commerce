<?php

namespace App\Http\Controllers;

use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\Post;
use App\Models\Product;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class AdminAnalyticsController extends Controller
{
    /**
     * Get aggregate analytics for the admin dashboard.
     */
    public function stats(): JsonResponse
    {
        $totalProducts = Product::count();
        $activeProducts = Product::where('status', Product::STATUS_ACTIVE)->count();
        $lowStockProducts = Product::where('stock', '<', 5)->count();

        $totalOrders = Order::count();
        $pendingOrders = Order::where('status', Order::STATUS_PENDING)->count();
        $processingOrders = Order::where('status', Order::STATUS_PROCESSING)->count();
        $shippedOrders = Order::where('status', Order::STATUS_SHIPPED)->count();
        $completedOrders = Order::where('status', Order::STATUS_COMPLETED)->count();

        $totalSales = (float) Order::where('status', '!=', Order::STATUS_CANCELLED)->sum('total');

        $totalPosts = Post::count();
        $publishedPosts = Post::where('status', Post::STATUS_PUBLISHED)->count();

        $totalCustomers = User::where('role', User::ROLE_CUSTOMER)->count();

        $recentOrders = Order::with(['user', 'items.product'])
                             ->orderBy('created_at', 'desc')
                             ->take(5)
                             ->get();

        return response()->json([
            'metrics' => [
                'total_sales' => $totalSales,
                'total_sales_formatted' => '$' . number_format($totalSales, 2),
                'total_products' => $totalProducts,
                'active_products' => $activeProducts,
                'low_stock_products' => $lowStockProducts,
                'total_orders' => $totalOrders,
                'pending_orders' => $pendingOrders,
                'processing_orders' => $processingOrders,
                'shipped_orders' => $shippedOrders,
                'completed_orders' => $completedOrders,
                'published_posts' => $publishedPosts,
                'total_posts' => $totalPosts,
                'total_customers' => $totalCustomers,
            ],
            'recent_orders' => OrderResource::collection($recentOrders),
        ]);
    }
}
