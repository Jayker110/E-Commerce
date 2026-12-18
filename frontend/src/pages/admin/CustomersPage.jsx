import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  Users,
  Search,
  ShoppingBag,
  ShieldAlert,
  Key,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Clock,
  DollarSign,
  UserCheck,
  UserX,
  ExternalLink,
} from 'lucide-react';

export const CustomersPage = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Drawer / Modal states
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [actionCustomer, setActionCustomer] = useState(null);
  const [actionType, setActionType] = useState(null); // 'status' or 'password'
  const [tempPasswordResult, setTempPasswordResult] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const res = await api.getCustomers({ search, status: statusFilter });
      setCustomers(res.data || []);
    } catch (err) {
      console.error('Failed to load customers:', err);
      setToast({ type: 'error', message: 'Failed to load customer directory.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search, statusFilter]);

  const handleOpenDetails = async (id) => {
    setLoadingDetails(true);
    try {
      const data = await api.getCustomer(id);
      setSelectedCustomer(data);
    } catch (err) {
      console.error('Failed to load customer profile:', err);
      setToast({ type: 'error', message: 'Could not load customer profile details.' });
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleStatusSubmit = async () => {
    if (!actionCustomer) return;
    setSubmitting(true);
    const newStatus = actionCustomer.status === 'active' ? 'suspended' : 'active';
    try {
      await api.updateCustomerStatus(actionCustomer.id, {
        status: newStatus,
        admin_notes: statusNote,
      });
      setToast({
        type: 'success',
        message: `Customer ${actionCustomer.email} is now ${newStatus}.`,
      });
      setActionCustomer(null);
      setActionType(null);
      setStatusNote('');
      fetchCustomers();
    } catch (err) {
      console.error('Status update failed:', err);
      setToast({ type: 'error', message: 'Failed to update customer status.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!actionCustomer) return;
    setSubmitting(true);
    try {
      const res = await api.resetCustomerPassword(actionCustomer.id, {});
      setTempPasswordResult(res.temporary_password);
      setToast({ type: 'success', message: 'Temporary password generated successfully!' });
    } catch (err) {
      console.error('Password reset failed:', err);
      setToast({ type: 'error', message: 'Failed to reset customer password.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Customer Directory</h1>
        <p className="text-slate-400 text-sm mt-1">
          Inspect registered shopper accounts, lifetime spend, purchase histories, and manage security credentials.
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

      {/* Search & Status Filters */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search by name or email address..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 w-full sm:w-48"
        >
          <option value="">All Account Statuses</option>
          <option value="active">Active Accounts</option>
          <option value="suspended">Suspended Accounts</option>
        </select>
      </div>

      {/* Customers Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center p-12 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-brand-500 mr-2" />
            <span>Loading customer directory...</span>
          </div>
        ) : customers.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No customers found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/40 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-6 font-semibold">Customer</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Orders Placed</th>
                  <th className="py-3.5 px-4 font-semibold">Total Spend</th>
                  <th className="py-3.5 px-4 font-semibold">Last Active</th>
                  <th className="py-3.5 px-6 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-800/30 transition">
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-600 to-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                          {c.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{c.name}</p>
                          <p className="text-xs text-slate-400">{c.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wider border ${
                          c.status === 'active'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}
                      >
                        {c.status || 'active'}
                      </span>
                    </td>

                    <td className="py-4 px-4 font-medium text-slate-200">
                      {c.orders_count || 0} orders
                    </td>

                    <td className="py-4 px-4 font-bold text-white">
                      ${Number(c.orders_sum_total || 0).toFixed(2)}
                    </td>

                    <td className="py-4 px-4 text-xs text-slate-400">
                      {c.last_login_at
                        ? new Date(c.last_login_at).toLocaleDateString()
                        : 'Recent'}
                    </td>

                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => handleOpenDetails(c.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-brand-400 hover:bg-slate-800 transition"
                        title="View Full Profile & History"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setActionCustomer(c);
                          setActionType('status');
                        }}
                        className={`p-1.5 rounded-lg transition ${
                          c.status === 'active'
                            ? 'text-slate-400 hover:text-amber-400 hover:bg-amber-500/10'
                            : 'text-slate-400 hover:text-emerald-400 hover:bg-emerald-500/10'
                        }`}
                        title={c.status === 'active' ? 'Suspend Account' : 'Activate Account'}
                      >
                        {c.status === 'active' ? (
                          <UserX className="w-4 h-4" />
                        ) : (
                          <UserCheck className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        onClick={() => {
                          setActionCustomer(c);
                          setActionType('password');
                          setTempPasswordResult('');
                        }}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition"
                        title="Reset Password"
                      >
                        <Key className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Customer Profile & Purchase History Modal */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-3xl w-full rounded-3xl p-6 sm:p-8 max-h-[85vh] overflow-y-auto shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setSelectedCustomer(null)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Profile Overview */}
            <div className="flex items-center space-x-4 mb-6 pb-6 border-b border-slate-800">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-brand-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold">
                {selectedCustomer.name.charAt(0)}
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{selectedCustomer.name}</h2>
                <p className="text-xs text-slate-400">{selectedCustomer.email}</p>
                <div className="flex items-center space-x-3 mt-2 text-xs">
                  <span className="text-emerald-400 font-semibold">
                    Lifetime Spend: ${Number(selectedCustomer.orders_sum_total || 0).toFixed(2)}
                  </span>
                  <span>•</span>
                  <span className="text-slate-400">
                    Total Orders: {selectedCustomer.orders_count || 0}
                  </span>
                </div>
              </div>
            </div>

            {/* Orders History Tab */}
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
                  Purchase History ({selectedCustomer.orders?.length || 0})
                </h3>

                {selectedCustomer.orders?.length === 0 ? (
                  <p className="text-xs text-slate-500 py-3">No orders placed by this customer yet.</p>
                ) : (
                  <div className="space-y-3">
                    {selectedCustomer.orders?.map((ord) => (
                      <div
                        key={ord.id}
                        className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center space-x-2">
                            <span className="font-bold text-white text-sm">Order #{ord.id}</span>
                            <span className="text-xs px-2 py-0.5 rounded-full uppercase font-semibold bg-slate-800 text-brand-300">
                              {ord.status}
                            </span>
                          </div>
                          <p className="text-xs text-slate-400 mt-1">
                            {new Date(ord.created_at).toLocaleDateString()} • {ord.items?.length || 0} items
                          </p>
                        </div>
                        <div className="font-extrabold text-white text-base">
                          ${Number(ord.total).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Support Tickets Tab */}
              <div>
                <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-3">
                  Support Inquiries & RMAs ({selectedCustomer.support_tickets?.length || 0})
                </h3>
                {selectedCustomer.support_tickets?.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">No support or RMA tickets submitted.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedCustomer.support_tickets?.map((t) => (
                      <div key={t.id} className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs">
                        <div className="flex justify-between font-semibold text-white mb-1">
                          <span>{t.subject}</span>
                          <span className="uppercase text-brand-400">{t.status}</span>
                        </div>
                        <p className="text-slate-400">{t.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Action Modal (Suspend / Password Reset) */}
      {actionCustomer && actionType && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-2xl p-6 shadow-2xl">
            {actionType === 'status' ? (
              <>
                <h3 className="text-lg font-bold text-white mb-2">
                  {actionCustomer.status === 'active' ? 'Suspend Customer Account' : 'Reactivate Customer Account'}
                </h3>
                <p className="text-xs text-slate-400 mb-4">
                  {actionCustomer.status === 'active'
                    ? `Suspending ${actionCustomer.email} will block checkout and account login.`
                    : `Reactivating ${actionCustomer.email} will restore normal storefront access.`}
                </p>

                <div className="mb-5">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Reason / Administrative Note
                  </label>
                  <textarea
                    rows={3}
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="Provide context for this account action..."
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setActionCustomer(null);
                      setActionType(null);
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleStatusSubmit}
                    disabled={submitting}
                    className={`flex-1 py-2.5 rounded-xl text-white text-xs font-semibold flex items-center justify-center space-x-1 ${
                      actionCustomer.status === 'active'
                        ? 'bg-amber-500 hover:bg-amber-600'
                        : 'bg-emerald-500 hover:bg-emerald-600'
                    }`}
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                    <span>{actionCustomer.status === 'active' ? 'Suspend Account' : 'Activate Account'}</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <h3 className="text-lg font-bold text-white mb-2">Reset Customer Password</h3>
                <p className="text-xs text-slate-400 mb-4">
                  Generate a secure temporary password for <span className="text-white font-semibold">{actionCustomer.email}</span>.
                </p>

                {tempPasswordResult ? (
                  <div className="bg-slate-950 border border-emerald-500/30 p-4 rounded-xl mb-6">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Temporary Password</span>
                    <p className="text-lg font-mono font-bold text-emerald-400 select-all">{tempPasswordResult}</p>
                    <span className="text-[10px] text-slate-500 block mt-1">Copy and share this securely with the customer.</span>
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 mb-6 bg-slate-950 p-3 rounded-xl border border-slate-800">
                    A 10-character encrypted key will be generated. The user can change it once logged in.
                  </p>
                )}

                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setActionCustomer(null);
                      setActionType(null);
                      setTempPasswordResult('');
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
                  >
                    {tempPasswordResult ? 'Done' : 'Cancel'}
                  </button>
                  {!tempPasswordResult && (
                    <button
                      onClick={handlePasswordReset}
                      disabled={submitting}
                      className="flex-1 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white text-xs font-semibold flex items-center justify-center"
                    >
                      {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                      <span>Generate Password</span>
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomersPage;
