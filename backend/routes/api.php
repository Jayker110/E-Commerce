<?php

use App\Http\Controllers\AdminAnalyticsController;
use App\Http\Controllers\AdminAuditLogController;
use App\Http\Controllers\AdminCustomerController;
use App\Http\Controllers\AdminDiscountController;
use App\Http\Controllers\AdminPostController;
use App\Http\Controllers\AdminProductController;
use App\Http\Controllers\AdminRbacController;
use App\Http\Controllers\AdminSeoController;
use App\Http\Controllers\AdminSiteSettingController;
use App\Http\Controllers\AdminStaffManagementController;
use App\Http\Controllers\AdminSupplierController;
use App\Http\Controllers\AdminSupportController;
use App\Http\Controllers\AdminSystemHealthController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\PublicPostController;
use App\Http\Controllers\PublicProductController;
use App\Http\Controllers\PublicSettingController;
use App\Http\Controllers\StaffOrderController;
use App\Http\Controllers\StaffProductController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/

// Health Check
Route::get('/health', function () {
    try {
        $result = DB::select('SELECT 1 as ok');
        $dbOk = !empty($result) && ($result[0]->ok == 1);
        return response()->json([
            'status' => 'ok',
            'database' => 'sqlsrv',
            'database_connected' => $dbOk,
            'timestamp' => now()->toIso8601String(),
        ]);
    } catch (\Throwable $e) {
        return response()->json([
            'status' => 'error',
            'database' => 'sqlsrv',
            'database_connected' => false,
            'error' => $e->getMessage(),
        ], 500);
    }
});

// Storefront Settings, Products, and Posts
Route::get('/settings', [PublicSettingController::class, 'index']);
Route::get('/products', [PublicProductController::class, 'index']);
Route::get('/products/{slug}', [PublicProductController::class, 'show']);
Route::get('/posts', [PublicPostController::class, 'index']);
Route::get('/posts/{slug}', [PublicPostController::class, 'show']);

// Checkout, Payment Gateways (Stripe, KHQR, COD), and Digital Invoices
Route::post('/discounts/validate', [\App\Http\Controllers\PublicCheckoutController::class, 'validateDiscount']);
Route::post('/orders/checkout', [\App\Http\Controllers\PublicCheckoutController::class, 'checkout']);
Route::post('/orders/{id}/verify-payment', [\App\Http\Controllers\PublicCheckoutController::class, 'verifyPayment']);
Route::post('/orders/{id}/verify-khqr', [\App\Http\Controllers\PublicCheckoutController::class, 'verifyKhqrPayment']);
Route::post('/orders/{id}/create-payment-intent', [\App\Http\Controllers\PublicCheckoutController::class, 'createPaymentIntent']);
Route::get('/orders/{id}/payment-status', [\App\Http\Controllers\PublicCheckoutController::class, 'paymentStatus']);
Route::get('/orders/{id}/invoice', [\App\Http\Controllers\PublicCheckoutController::class, 'getInvoice']);

// Payment Gateway Webhooks (Public callback endpoints)
Route::post('/webhooks/stripe', [\App\Http\Controllers\PaymentWebhookController::class, 'stripe']);
Route::post('/webhooks/bakong', [\App\Http\Controllers\PaymentWebhookController::class, 'bakong']);

// Authentication
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

/*
|--------------------------------------------------------------------------
| Authenticated Routes (Any Role)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
});

/*
|--------------------------------------------------------------------------
| Admin-Only Routes (role:admin)
|--------------------------------------------------------------------------
*/
Route::prefix('admin')
    ->middleware(['auth:sanctum', 'role:admin'])
    ->group(function () {
        // Analytics
        Route::get('/analytics', [AdminAnalyticsController::class, 'stats']);

        // Site Settings
        Route::put('/settings', [AdminSiteSettingController::class, 'update']);
        Route::post('/settings/upload-image', [AdminSiteSettingController::class, 'uploadImage']);

        // Products CRUD
        Route::get('/products', [AdminProductController::class, 'index']);
        Route::post('/products', [AdminProductController::class, 'store']);
        Route::get('/products/{id}', [AdminProductController::class, 'show']);
        Route::put('/products/{id}', [AdminProductController::class, 'update']);
        Route::delete('/products/{id}', [AdminProductController::class, 'destroy']);

        // Posts CRUD
        Route::get('/posts', [AdminPostController::class, 'index']);
        Route::post('/posts', [AdminPostController::class, 'store']);
        Route::get('/posts/{id}', [AdminPostController::class, 'show']);
        Route::put('/posts/{id}', [AdminPostController::class, 'update']);
        Route::delete('/posts/{id}', [AdminPostController::class, 'destroy']);

        // Customer Management
        Route::get('/customers', [AdminCustomerController::class, 'index']);
        Route::get('/customers/{id}', [AdminCustomerController::class, 'show']);
        Route::patch('/customers/{id}/status', [AdminCustomerController::class, 'updateStatus']);
        Route::post('/customers/{id}/reset-password', [AdminCustomerController::class, 'resetPassword']);

        // Support & Returns (RMAs & Refunds)
        Route::get('/support', [AdminSupportController::class, 'index']);
        Route::get('/support/{id}', [AdminSupportController::class, 'show']);
        Route::put('/support/{id}', [AdminSupportController::class, 'update']);
        Route::post('/support/{id}/refund', [AdminSupportController::class, 'processRefund']);

        // Marketing: Discounts & Coupons
        Route::get('/discounts', [AdminDiscountController::class, 'index']);
        Route::post('/discounts', [AdminDiscountController::class, 'store']);
        Route::get('/discounts/{id}', [AdminDiscountController::class, 'show']);
        Route::put('/discounts/{id}', [AdminDiscountController::class, 'update']);
        Route::delete('/discounts/{id}', [AdminDiscountController::class, 'destroy']);

        // Marketing: SEO & URL Redirects
        Route::get('/seo', [AdminSeoController::class, 'index']);
        Route::post('/seo', [AdminSeoController::class, 'store']);
        Route::delete('/seo/{id}', [AdminSeoController::class, 'destroy']);
        Route::get('/redirects', [AdminSeoController::class, 'getRedirects']);
        Route::post('/redirects', [AdminSeoController::class, 'storeRedirect']);
        Route::put('/redirects/{id}', [AdminSeoController::class, 'updateRedirect']);
        Route::delete('/redirects/{id}', [AdminSeoController::class, 'destroyRedirect']);

        // Inventory: Suppliers & Purchase Orders
        Route::get('/suppliers', [AdminSupplierController::class, 'index']);
        Route::post('/suppliers', [AdminSupplierController::class, 'store']);
        Route::put('/suppliers/{id}', [AdminSupplierController::class, 'update']);
        Route::delete('/suppliers/{id}', [AdminSupplierController::class, 'destroy']);
        Route::get('/purchase-orders', [AdminSupplierController::class, 'getPurchaseOrders']);
        Route::post('/purchase-orders', [AdminSupplierController::class, 'storePurchaseOrder']);
        Route::patch('/purchase-orders/{id}/status', [AdminSupplierController::class, 'updatePurchaseOrderStatus']);

        // Staff & Team Management
        Route::get('/staff', [AdminStaffManagementController::class, 'index']);
        Route::put('/staff/{id}', [AdminStaffManagementController::class, 'updateStaff']);
        Route::post('/staff/{id}/revoke', [AdminStaffManagementController::class, 'revokeSessions']);
        Route::post('/staff/{id}/reset-password', [AdminStaffManagementController::class, 'resetPassword']);
        Route::get('/invitations', [AdminStaffManagementController::class, 'getInvitations']);
        Route::post('/invitations', [AdminStaffManagementController::class, 'sendInvitation']);
        Route::delete('/invitations/{id}', [AdminStaffManagementController::class, 'cancelInvitation']);

        // RBAC Custom Roles & Permissions Matrix
        Route::get('/roles', [AdminRbacController::class, 'index']);
        Route::post('/roles', [AdminRbacController::class, 'store']);
        Route::put('/roles/{id}', [AdminRbacController::class, 'update']);
        Route::delete('/roles/{id}', [AdminRbacController::class, 'destroy']);

        // Audit Logging
        Route::get('/audit-logs', [AdminAuditLogController::class, 'index']);

        // System Health & SQL Server Diagnostics
        Route::get('/system/diagnostics', [AdminSystemHealthController::class, 'diagnostics']);
        Route::post('/system/backup', [AdminSystemHealthController::class, 'triggerBackup']);
    });

/*
|--------------------------------------------------------------------------
| Staff & Admin Routes (role:admin,staff)
|--------------------------------------------------------------------------
*/
Route::prefix('staff')
    ->middleware(['auth:sanctum', 'role:admin,staff'])
    ->group(function () {
        // Inventory Management
        Route::get('/products', [StaffProductController::class, 'index']);
        Route::patch('/products/{id}/stock', [StaffProductController::class, 'updateStock']);

        // Order Fulfillment
        Route::get('/orders', [StaffOrderController::class, 'index']);
        Route::get('/orders/{id}', [StaffOrderController::class, 'show']);
        Route::patch('/orders/{id}/status', [StaffOrderController::class, 'updateStatus']);
    });
