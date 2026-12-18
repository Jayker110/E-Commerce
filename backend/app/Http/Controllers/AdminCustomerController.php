<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminCustomerController extends Controller
{
    /**
     * Display a listing of registered customers with purchase history totals.
     */
    public function index(Request $request): JsonResponse
    {
        $query = User::where('role', User::ROLE_CUSTOMER)
                     ->withCount('orders')
                     ->withSum(['orders' => function ($q) {
                         $q->where('status', '!=', 'cancelled');
                     }], 'total');

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        $customers = $query->orderBy('created_at', 'desc')
                           ->paginate((int) $request->input('per_page', 15));

        return response()->json($customers);
    }

    /**
     * Display individual customer profile, order history, and RMA support tickets.
     */
    public function show(int $id): JsonResponse
    {
        $customer = User::where('role', User::ROLE_CUSTOMER)
                        ->with(['orders.items.product', 'supportTickets.order'])
                        ->withCount('orders')
                        ->withSum(['orders' => function ($q) {
                            $q->where('status', '!=', 'cancelled');
                        }], 'total')
                        ->findOrFail($id);

        return response()->json($customer);
    }

    /**
     * Suspend or activate a customer account.
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:active,suspended'],
            'admin_notes' => ['nullable', 'string'],
        ]);

        $customer = User::where('role', User::ROLE_CUSTOMER)->findOrFail($id);
        $customer->status = $validated['status'];
        if (isset($validated['admin_notes'])) {
            $customer->admin_notes = $validated['admin_notes'];
        }
        $customer->save();

        AuditLog::log(
            'Customers',
            $validated['status'] === 'suspended' ? 'Account Suspended' : 'Account Activated',
            "Customer {$customer->email} status set to {$customer->status}."
        );

        return response()->json([
            'message' => "Customer account is now {$customer->status}.",
            'customer' => $customer,
        ]);
    }

    /**
     * Reset customer password / generate temporary credentials.
     */
    public function resetPassword(Request $request, int $id): JsonResponse
    {
        $customer = User::where('role', User::ROLE_CUSTOMER)->findOrFail($id);
        
        $tempPassword = $request->input('password') ?: Str::random(10);
        $customer->password = Hash::make($tempPassword);
        $customer->save();

        AuditLog::log(
            'Customers',
            'Password Reset',
            "Generated new password for customer {$customer->email}."
        );

        return response()->json([
            'message' => 'Password reset successfully.',
            'temporary_password' => $tempPassword,
        ]);
    }
}
