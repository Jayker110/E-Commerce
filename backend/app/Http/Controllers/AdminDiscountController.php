<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Discount;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminDiscountController extends Controller
{
    /**
     * Display a listing of discount codes and promotions.
     */
    public function index(Request $request): JsonResponse
    {
        $query = Discount::query();

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('code', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        if ($status = $request->input('status')) {
            $query->where('status', $status);
        }

        $discounts = $query->orderBy('created_at', 'desc')
                           ->paginate((int) $request->input('per_page', 15));

        return response()->json($discounts);
    }

    /**
     * Store a newly created promo code.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:50', 'unique:discounts,code'],
            'description' => ['nullable', 'string', 'max:255'],
            'type' => ['required', 'in:percentage,fixed'],
            'value' => ['required', 'numeric', 'min:0.01'],
            'min_spend' => ['nullable', 'numeric', 'min:0'],
            'usage_limit' => ['nullable', 'integer', 'min:1'],
            'starts_at' => ['nullable', 'date'],
            'expires_at' => ['nullable', 'date', 'after_or_equal:starts_at'],
            'status' => ['required', 'in:active,disabled'],
        ]);

        $validated['code'] = strtoupper(trim($validated['code']));
        $discount = Discount::create($validated);

        AuditLog::log(
            'Marketing',
            'Coupon Created',
            "Generated promo code {$discount->code} ({$discount->type}: {$discount->value})."
        );

        return response()->json([
            'message' => 'Discount coupon created successfully.',
            'discount' => $discount,
        ], 201);
    }

    /**
     * Display the specified discount.
     */
    public function show(int $id): JsonResponse
    {
        $discount = Discount::findOrFail($id);
        return response()->json($discount);
    }

    /**
     * Update the specified promo code.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $discount = Discount::findOrFail($id);

        $validated = $request->validate([
            'code' => ['sometimes', 'required', 'string', 'max:50', Rule::unique('discounts', 'code')->ignore($discount->id)],
            'description' => ['nullable', 'string', 'max:255'],
            'type' => ['sometimes', 'required', 'in:percentage,fixed'],
            'value' => ['sometimes', 'required', 'numeric', 'min:0.01'],
            'min_spend' => ['nullable', 'numeric', 'min:0'],
            'usage_limit' => ['nullable', 'integer', 'min:1'],
            'starts_at' => ['nullable', 'date'],
            'expires_at' => ['nullable', 'date'],
            'status' => ['sometimes', 'required', 'in:active,disabled,expired'],
        ]);

        if (isset($validated['code'])) {
            $validated['code'] = strtoupper(trim($validated['code']));
        }

        $discount->update($validated);

        AuditLog::log(
            'Marketing',
            'Coupon Updated',
            "Updated promo code {$discount->code}."
        );

        return response()->json([
            'message' => 'Discount coupon updated successfully.',
            'discount' => $discount,
        ]);
    }

    /**
     * Remove the specified promo code.
     */
    public function destroy(int $id): JsonResponse
    {
        $discount = Discount::findOrFail($id);
        $code = $discount->code;
        $discount->delete();

        AuditLog::log(
            'Marketing',
            'Coupon Deleted',
            "Deleted promo code {$code}."
        );

        return response()->json([
            'message' => 'Discount coupon deleted successfully.',
        ]);
    }
}
