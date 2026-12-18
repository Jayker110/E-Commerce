<?php

namespace App\Http\Controllers;

use App\Models\AuditLog;
use App\Models\Order;
use App\Models\SupportTicket;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminSupportController extends Controller
{
    /**
     * Display a listing of support tickets, RMAs, and refund requests.
     */
    public function index(Request $request): JsonResponse
    {
        $query = SupportTicket::with(['order.items.product', 'user']);

        if ($type = $request->input('type')) {
            if ($type !== 'all') {
                $query->where('type', $type);
            }
        }

        if ($status = $request->input('status')) {
            if ($status !== 'all') {
                $query->where('status', $status);
            }
        }

        if ($search = $request->input('search')) {
            $query->where(function ($q) use ($search) {
                $q->where('subject', 'like', "%{$search}%")
                  ->orWhere('customer_name', 'like', "%{$search}%")
                  ->orWhere('customer_email', 'like', "%{$search}%");
            });
        }

        $tickets = $query->orderBy('created_at', 'desc')
                         ->paginate((int) $request->input('per_page', 15));

        return response()->json($tickets);
    }

    /**
     * Display the specified ticket with associated order items.
     */
    public function show(int $id): JsonResponse
    {
        $ticket = SupportTicket::with(['order.items.product', 'user'])->findOrFail($id);

        return response()->json($ticket);
    }

    /**
     * Update ticket status, priority, and admin response.
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $ticket = SupportTicket::findOrFail($id);

        $validated = $request->validate([
            'status' => ['sometimes', 'required', 'in:open,in_progress,resolved,closed'],
            'priority' => ['sometimes', 'required', 'in:low,medium,high,urgent'],
            'admin_response' => ['nullable', 'string'],
        ]);

        $ticket->update($validated);

        AuditLog::log(
            'Support & Returns',
            'Ticket Updated',
            "Ticket #{$ticket->id} ({$ticket->subject}) status updated to {$ticket->status}."
        );

        return response()->json([
            'message' => 'Ticket updated successfully.',
            'ticket' => $ticket,
        ]);
    }

    /**
     * Issue refund directly tied to an order and resolve RMA.
     */
    public function processRefund(Request $request, int $id): JsonResponse
    {
        $ticket = SupportTicket::with('order')->findOrFail($id);

        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
            'notes' => ['nullable', 'string'],
        ]);

        $refundAmount = (float) $validated['amount'];
        $gatewayResult = null;

        // Process refund via real gateway driver if associated order exists
        if ($ticket->order) {
            try {
                $paymentManager = app(\App\Services\Payment\PaymentGatewayManager::class);
                $gatewayResult = $paymentManager->processRefund(
                    $ticket->order,
                    $refundAmount,
                    $validated['notes'] ?? 'RMA Refund from Support Ticket #' . $ticket->id
                );
            } catch (\Throwable $e) {
                \Illuminate\Support\Facades\Log::warning("Gateway refund warning: " . $e->getMessage());
            }
        }

        $ticket->refund_amount = $refundAmount;
        $ticket->status = 'resolved';
        $ticket->admin_response = ($ticket->admin_response ? $ticket->admin_response . "\n\n" : "") .
            "Refund of $" . number_format($refundAmount, 2) . " processed via " . ($ticket->order?->payment_method ?? 'gateway') . ". " . ($validated['notes'] ?? '');
        $ticket->save();

        AuditLog::log(
            'Support & Returns',
            'Refund Issued',
            "Issued refund of \${$refundAmount} for Ticket #{$ticket->id} (Order #" . ($ticket->order_id ?? 'N/A') . ")."
        );

        return response()->json([
            'message' => "Refund of $" . number_format($refundAmount, 2) . " processed and ticket resolved.",
            'ticket' => $ticket,
            'gateway_result' => $gatewayResult,
        ]);
    }
}
