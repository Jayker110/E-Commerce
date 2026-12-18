<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Product;
use App\Models\PurchaseOrder;
use App\Models\Supplier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminSupplierController extends Controller
{
    /**
     * Get suppliers directory.
     */
    public function index(): JsonResponse
    {
        $suppliers = Supplier::withCount('purchaseOrders')
                             ->orderBy('name', 'asc')
                             ->get();
        return response()->json($suppliers);
    }

    /**
     * Create a new supplier.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'contact_person' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'lead_time_days' => ['required', 'integer', 'min:1'],
            'address' => ['nullable', 'string'],
            'status' => ['required', 'in:active,inactive'],
        ]);

        $supplier = Supplier::create($validated);

        AuditLog::log(
            'Inventory & Suppliers',
            'Supplier Added',
            "Added new supplier: {$supplier->name}."
        );

        return response()->json([
            'message' => 'Supplier added successfully.',
            'supplier' => $supplier,
        ], 201);
    }

    /**
     * Update supplier details.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $supplier = Supplier::findOrFail($id);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'contact_person' => ['nullable', 'string', 'max:255'],
            'email' => ['nullable', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'lead_time_days' => ['sometimes', 'required', 'integer', 'min:1'],
            'address' => ['nullable', 'string'],
            'status' => ['sometimes', 'required', 'in:active,inactive'],
        ]);

        $supplier->update($validated);

        return response()->json([
            'message' => 'Supplier updated successfully.',
            'supplier' => $supplier,
        ]);
    }

    /**
     * Delete a supplier.
     */
    public function destroy(int $id): JsonResponse
    {
        $supplier = Supplier::findOrFail($id);
        $name = $supplier->name;
        $supplier->delete();

        AuditLog::log(
            'Inventory & Suppliers',
            'Supplier Deleted',
            "Deleted supplier {$name}."
        );

        return response()->json([
            'message' => 'Supplier removed.',
        ]);
    }

    /**
     * Get restock Purchase Orders list.
     */
    public function getPurchaseOrders(Request $request): JsonResponse
    {
        $query = PurchaseOrder::with(['supplier', 'product']);

        if ($status = $request->input('status')) {
            if ($status !== 'all') {
                $query->where('status', $status);
            }
        }

        $pos = $query->orderBy('created_at', 'desc')
                     ->paginate((int) $request->input('per_page', 15));

        return response()->json($pos);
    }

    /**
     * Create a restock Purchase Order.
     */
    public function storePurchaseOrder(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'supplier_id' => ['required', 'exists:suppliers,id'],
            'product_id' => ['required', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1'],
            'unit_cost' => ['required', 'numeric', 'min:0'],
            'expected_delivery' => ['nullable', 'date'],
            'notes' => ['nullable', 'string'],
        ]);

        $poNumber = 'PO-' . date('Y') . '-' . strtoupper(Str::random(5));
        $totalCost = $validated['quantity'] * $validated['unit_cost'];

        $po = PurchaseOrder::create([
            'po_number' => $poNumber,
            'supplier_id' => $validated['supplier_id'],
            'product_id' => $validated['product_id'],
            'quantity' => $validated['quantity'],
            'unit_cost' => $validated['unit_cost'],
            'total_cost' => $totalCost,
            'status' => 'draft',
            'expected_delivery' => $validated['expected_delivery'] ?? null,
            'notes' => $validated['notes'] ?? null,
        ]);

        $po->load(['supplier', 'product']);

        AuditLog::log(
            'Inventory & Suppliers',
            'Purchase Order Created',
            "Created restock PO #{$po->po_number} for {$po->quantity} units of '{$po->product?->name}'."
        );

        return response()->json([
            'message' => "Purchase Order {$po->po_number} created successfully.",
            'purchase_order' => $po,
        ], 201);
    }

    /**
     * Update Purchase Order status (advances to ordered, received, cancelled).
     */
    public function updatePurchaseOrderStatus(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:draft,ordered,received,cancelled'],
        ]);

        $po = PurchaseOrder::with('product')->findOrFail($id);
        $oldStatus = $po->status;
        $po->status = $validated['status'];
        $po->save();

        // If newly marked as received, automatically increment product catalogue stock
        if ($oldStatus !== 'received' && $validated['status'] === 'received' && $po->product) {
            $po->product->stock += $po->quantity;
            $po->product->save();

            AuditLog::log(
                'Inventory & Suppliers',
                'Stock Auto-Restocked',
                "Restocked +{$po->quantity} units into {$po->product->name} via PO #{$po->po_number}."
            );
        }

        AuditLog::log(
            'Inventory & Suppliers',
            'PO Status Updated',
            "PO #{$po->po_number} status updated to {$po->status}."
        );

        return response()->json([
            'message' => "Purchase order #{$po->po_number} is now {$po->status}." . ($validated['status'] === 'received' ? " Product stock was automatically updated." : ""),
            'purchase_order' => $po->load(['supplier', 'product']),
        ]);
    }
}
