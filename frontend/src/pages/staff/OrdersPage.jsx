import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import InvoiceModal from '../../components/common/InvoiceModal';
import {
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Clock,
  PackageCheck,
  Truck,
  CheckCheck,
  XCircle,
  Search,
  FileText,
  CreditCard,
  QrCode,
  DollarSign,
} from 'lucide-react';

export const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusTab, setStatusTab] = useState('all');
  const [search, setSearch] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const [invoiceModalOrderId, setInvoiceModalOrderId] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.getStaffOrders({
        status: statusTab,
        search,
      });
      setOrders(res.data || []);
    } catch (err) {
      console.error('Failed to load orders:', err);
      setToast({ type: 'error', message: 'Failed to load order records.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusTab, search]);

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      const res = await api.updateOrderStatus(orderId, newStatus);
      // Update local order
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      setToast({ type: 'success', message: res.message || 'Order status updated!' });
    } catch (err) {
      console.error('Failed to update status:', err);
      const msg = err.response?.data?.message || 'Failed to update order status.';
      setToast({ type: 'error', message: msg });
    } finally {
      setUpdatingId(null);
    }
  };

  const statusOptions = [
    { value: 'all', label: 'All Orders' },
    { value: 'pending', label: 'Pending' },
    { value: 'processing', label: 'Processing' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  const statusBadges = {
    pending: { label: 'Pending', color: 'bg-amber-500/10 text-amber-300 border-amber-500/30' },
    processing: { label: 'Processing', color: 'bg-brand-500/10 text-brand-300 border-brand-500/30' },
    shipped: { label: 'Shipped', color: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30' },
    completed: { label: 'Completed', color: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30' },
    cancelled: { label: 'Cancelled', color: 'bg-red-500/10 text-red-300 border-red-500/30' },
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Order Fulfillment Pipeline</h1>
        <p className="text-slate-400 text-sm mt-1">
          Inspect customer order details, KHQR payment settlements, and print digital invoices.
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`p-4 rounded-2xl flex items-center space-x-3 text-sm animate-in fade-in duration-200 border ${
            toast.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
              : 'bg-red-500/10 border-red-500/20 text-red-300'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Status Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        {/* Filter Tabs */}
        <div className="flex items-center space-x-1.5 p-1 bg-slate-900 border border-slate-800 rounded-2xl overflow-x-auto max-w-full">
          {statusOptions.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatusTab(tab.value)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize whitespace-nowrap transition ${
                statusTab === tab.value
                  ? 'bg-emerald-500 text-slate-950 shadow-sm font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative w-full sm:w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Search className="w-3.5 h-3.5" />
          </div>
          <input
            type="text"
            placeholder="Search customer / invoice..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Orders List */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center p-12 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-500 mr-2" />
            <span>Loading orders pipeline...</span>
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No orders found for this status view.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {orders.map((order) => {
              const isExpanded = expandedOrderId === order.id;
              const isUpdating = updatingId === order.id;
              const badge = statusBadges[order.status] || { label: order.status, color: 'bg-slate-800 text-slate-300' };

              return (
                <div key={order.id} className="transition hover:bg-slate-800/20">
                  {/* Order Summary Row */}
                  <div
                    onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}
                    className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="w-10 h-10 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center font-bold text-sm text-white">
                        #{order.id}
                      </div>

                      <div>
                        <div className="flex items-center space-x-2">
                          <p className="font-bold text-white text-sm">{order.customer_name || 'Customer'}</p>
                          <span className="text-xs text-slate-500 font-mono">({order.invoice_number || `INV-2026-${order.id}`})</span>
                        </div>
                        <div className="flex items-center space-x-3 text-xs text-slate-400 mt-1">
                          <span>{order.items_count} item{order.items_count > 1 ? 's' : ''}</span>
                          <span>•</span>
                          <span className="text-slate-500">{order.created_at_formatted}</span>
                          <span>•</span>
                          {/* Payment badge */}
                          <span
                            className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                              order.payment_method === 'khqr'
                                ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                                : 'bg-slate-800 text-slate-300'
                            }`}
                          >
                            <span>{order.payment_method === 'khqr' ? 'KHQR Bakong' : order.payment_method || 'Card'}</span>
                          </span>

                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                              order.payment_status === 'paid'
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            }`}
                          >
                            {order.payment_status === 'paid' ? 'PAID' : 'UNPAID'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4 justify-between md:justify-end">
                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 block uppercase font-semibold">Total</span>
                        <span className="text-base font-extrabold text-white">{order.total_formatted}</span>
                      </div>

                      {/* Invoice Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setInvoiceModalOrderId(order.id);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1 transition"
                        title="View Official Invoice"
                      >
                        <FileText className="w-3.5 h-3.5 text-brand-400" />
                        <span>Invoice</span>
                      </button>

                      {/* Status Dropdown Selector */}
                      <div onClick={(e) => e.stopPropagation()} className="relative">
                        <select
                          value={order.status}
                          disabled={isUpdating}
                          onChange={(e) => handleStatusChange(order.id, e.target.value)}
                          className={`text-xs font-semibold uppercase tracking-wider py-1.5 pl-3 pr-8 rounded-full border focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer ${badge.color}`}
                        >
                          <option value="pending" className="bg-slate-900 text-amber-300">Pending</option>
                          <option value="processing" className="bg-slate-900 text-brand-300">Processing</option>
                          <option value="shipped" className="bg-slate-900 text-indigo-300">Shipped</option>
                          <option value="completed" className="bg-slate-900 text-emerald-300">Completed</option>
                          <option value="cancelled" className="bg-slate-900 text-red-300">Cancelled</option>
                        </select>
                      </div>

                      <div className="text-slate-500">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>

                  {/* Expandable Order Line Items Detail */}
                  {isExpanded && (
                    <div className="px-5 pb-5 pt-2 bg-slate-950/60 border-t border-slate-800/60 animate-in fade-in duration-200">
                      <div className="flex justify-between items-center mb-3">
                        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                          Order Line Items ({order.items_count})
                        </h4>
                        <button
                          onClick={() => setInvoiceModalOrderId(order.id)}
                          className="text-xs text-brand-400 hover:text-brand-300 font-semibold flex items-center space-x-1"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>Print Full Invoice</span>
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                        {order.items?.map((item) => (
                          <div
                            key={item.id}
                            className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 flex items-center space-x-3"
                          >
                            <div className="w-12 h-12 rounded-lg bg-slate-950 overflow-hidden shrink-0 border border-slate-800">
                              {item.product_image ? (
                                <img
                                  src={item.product_image}
                                  alt={item.product_name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-[8px] text-slate-600">
                                  No img
                                </div>
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-xs text-white truncate">
                                {item.product_name}
                              </p>
                              <p className="text-[11px] text-slate-400">
                                {item.quantity} × {item.price_formatted}
                              </p>
                              <p className="text-xs font-bold text-emerald-400 mt-0.5">
                                Subtotal: {item.subtotal_formatted}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Invoice Modal Preview */}
      {invoiceModalOrderId && (
        <InvoiceModal
          orderId={invoiceModalOrderId}
          onClose={() => setInvoiceModalOrderId(null)}
        />
      )}
    </div>
  );
};

export default OrdersPage;
