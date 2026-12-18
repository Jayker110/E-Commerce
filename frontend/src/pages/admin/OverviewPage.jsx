import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../api/client';
import {
  DollarSign,
  Package,
  ShoppingBag,
  FileText,
  AlertTriangle,
  Users,
  ArrowUpRight,
  Clock,
  CheckCircle,
  Truck,
} from 'lucide-react';

export const OverviewPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAnalytics()
      .then((res) => setData(res))
      .catch((err) => console.error('Failed to load analytics:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-slate-900 rounded w-48"></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-900 rounded-2xl"></div>
          ))}
        </div>
      </div>
    );
  }

  const metrics = data?.metrics || {};
  const recentOrders = data?.recent_orders || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Overview & Analytics</h1>
        <p className="text-slate-400 text-sm mt-1">Real-time store metrics, fulfillment progress, and catalogue health.</p>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Sales */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Sales</span>
            <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white">{metrics.total_sales_formatted || '$0.00'}</div>
          <span className="text-xs text-emerald-400 font-medium mt-1 inline-block">Lifetime gross revenue</span>
        </div>

        {/* Total Products */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Catalogue</span>
            <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-400">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white">{metrics.total_products || 0} Products</div>
          <div className="text-xs text-slate-400 mt-1">
            <span className="text-emerald-400 font-semibold">{metrics.active_products || 0}</span> active in storefront
          </div>
        </div>

        {/* Pending Orders */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pending Orders</span>
            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white">{metrics.pending_orders || 0} Awaiting</div>
          <div className="text-xs text-slate-400 mt-1">
            <span className="text-brand-400 font-semibold">{metrics.processing_orders || 0}</span> in fulfillment
          </div>
        </div>

        {/* Published Posts */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Published Articles</span>
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-400">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold text-white">{metrics.published_posts || 0} Stories</div>
          <span className="text-xs text-indigo-400 font-medium mt-1 inline-block">Active news strip</span>
        </div>
      </div>

      {/* Low Stock Warning Banner if any */}
      {metrics.low_stock_products > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-300">
                {metrics.low_stock_products} product{metrics.low_stock_products > 1 ? 's are' : ' is'} running low on inventory (&lt; 5 units)
              </p>
              <p className="text-xs text-slate-400">Restock inventory to prevent stockouts.</p>
            </div>
          </div>
          <Link
            to="/admin/products"
            className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-semibold transition"
          >
            Manage Stock
          </Link>
        </div>
      )}

      {/* Recent Orders Card */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-white">Recent Orders</h2>
            <p className="text-xs text-slate-400">Latest customer orders requiring fulfillment or tracking.</p>
          </div>
          <Link
            to="/admin/orders"
            className="inline-flex items-center space-x-1 text-xs font-semibold text-brand-400 hover:text-brand-300"
          >
            <span>View All Orders</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <p className="text-sm text-slate-500 py-6 text-center">No orders recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 border-b border-slate-800">
                <tr>
                  <th className="pb-3 font-semibold">Order ID</th>
                  <th className="pb-3 font-semibold">Customer</th>
                  <th className="pb-3 font-semibold">Total</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Created</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {recentOrders.map((order) => {
                  const statusColors = {
                    pending: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
                    processing: 'bg-brand-500/10 text-brand-400 border-brand-500/20',
                    shipped: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
                    completed: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
                    cancelled: 'bg-red-500/10 text-red-400 border-red-500/20',
                  };

                  return (
                    <tr key={order.id} className="hover:bg-slate-800/30 transition">
                      <td className="py-3.5 font-bold text-white">#{order.id}</td>
                      <td className="py-3.5 text-slate-300">
                        <p className="font-medium text-white">{order.customer_name}</p>
                        <p className="text-xs text-slate-500">{order.customer_email}</p>
                      </td>
                      <td className="py-3.5 font-bold text-white">{order.total_formatted}</td>
                      <td className="py-3.5">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider border ${
                            statusColors[order.status] || 'bg-slate-800 text-slate-300'
                          }`}
                        >
                          {order.status}
                        </span>
                      </td>
                      <td className="py-3.5 text-xs text-slate-400">{order.created_at_formatted}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default OverviewPage;
