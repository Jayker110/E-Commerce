import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  Truck,
  Plus,
  Edit2,
  Trash2,
  Building2,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Package,
  ArrowRight,
  ClipboardList,
} from 'lucide-react';

export const SuppliersPage = () => {
  const [activeTab, setActiveTab] = useState('pos'); // 'pos' or 'suppliers'
  const [suppliers, setSuppliers] = useState([]);
  const [purchaseOrders, setPurchaseOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Supplier modal
  const [supplierModalOpen, setSupplierModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  const [supplierForm, setSupplierForm] = useState({
    name: '',
    contact_person: '',
    email: '',
    phone: '',
    lead_time_days: '7',
    address: '',
    status: 'active',
  });

  // Purchase Order modal
  const [poModalOpen, setPoModalOpen] = useState(false);
  const [poForm, setPoForm] = useState({
    supplier_id: '',
    product_id: '',
    quantity: '25',
    unit_cost: '50.00',
    expected_delivery: '',
    notes: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [supRes, poRes, prodRes] = await Promise.all([
        api.getSuppliers(),
        api.getPurchaseOrders(),
        api.getAdminProducts({ per_page: 100 }),
      ]);
      setSuppliers(supRes || []);
      setPurchaseOrders(poRes.data || []);
      setProducts(prodRes.data || []);
    } catch (err) {
      console.error('Failed to load supplier/PO data:', err);
      setToast({ type: 'error', message: 'Failed to load suppliers and purchase orders.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenCreateSupplier = () => {
    setEditingSupplier(null);
    setSupplierForm({
      name: '',
      contact_person: '',
      email: '',
      phone: '',
      lead_time_days: '7',
      address: '',
      status: 'active',
    });
    setSupplierModalOpen(true);
  };

  const handleSaveSupplier = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingSupplier) {
        await api.updateSupplier(editingSupplier.id, supplierForm);
        setToast({ type: 'success', message: 'Supplier details updated.' });
      } else {
        await api.createSupplier(supplierForm);
        setToast({ type: 'success', message: 'New supplier added to directory.' });
      }
      setSupplierModalOpen(false);
      fetchData();
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to save supplier.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenCreatePo = () => {
    setPoForm({
      supplier_id: suppliers[0]?.id || '',
      product_id: products[0]?.id || '',
      quantity: '30',
      unit_cost: '75.00',
      expected_delivery: '',
      notes: '',
    });
    setPoModalOpen(true);
  };

  const handleSavePo = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.createPurchaseOrder(poForm);
      setToast({ type: 'success', message: 'Restock Purchase Order created successfully.' });
      setPoModalOpen(false);
      fetchData();
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to create purchase order.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdatePoStatus = async (id, status) => {
    try {
      const res = await api.updatePurchaseOrderStatus(id, status);
      setToast({ type: 'success', message: res.message });
      fetchData();
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to update PO status.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Suppliers & Restock Logistics</h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage hardware component manufacturers, purchase orders, and automate warehouse stock replenishment.
          </p>
        </div>

        <div className="flex space-x-2">
          {activeTab === 'pos' ? (
            <button
              onClick={handleOpenCreatePo}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm shadow-lg shadow-brand-500/20 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Create Restock PO</span>
            </button>
          ) : (
            <button
              onClick={handleOpenCreateSupplier}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm shadow-lg shadow-brand-500/20 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Supplier</span>
            </button>
          )}
        </div>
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

      {/* Tabs */}
      <div className="flex items-center space-x-2 p-1 bg-slate-900 border border-slate-800 rounded-2xl max-w-fit">
        <button
          onClick={() => setActiveTab('pos')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'pos'
              ? 'bg-brand-500 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          <span>Restock Purchase Orders ({purchaseOrders.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('suppliers')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'suppliers'
              ? 'bg-brand-500 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Suppliers Directory ({suppliers.length})</span>
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center p-12 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-brand-500 mr-2" />
          <span>Loading inventory logistics...</span>
        </div>
      ) : activeTab === 'pos' ? (
        /* Purchase Orders Table */
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/40 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-6 font-semibold">PO Number</th>
                  <th className="py-3.5 px-4 font-semibold">Supplier</th>
                  <th className="py-3.5 px-4 font-semibold">Product & Qty</th>
                  <th className="py-3.5 px-4 font-semibold">Total Cost</th>
                  <th className="py-3.5 px-4 font-semibold">Status Stage</th>
                  <th className="py-3.5 px-6 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {purchaseOrders.map((po) => (
                  <tr key={po.id} className="hover:bg-slate-800/30 transition">
                    <td className="py-4 px-6 font-mono font-bold text-white text-xs">
                      {po.po_number}
                    </td>

                    <td className="py-4 px-4 font-semibold text-slate-200 text-xs">
                      {po.supplier?.name || 'Supplier'}
                    </td>

                    <td className="py-4 px-4 text-xs">
                      <p className="font-semibold text-white">{po.product?.name}</p>
                      <p className="text-slate-400">
                        {po.quantity} units @ ${Number(po.unit_cost).toFixed(2)}/ea
                      </p>
                    </td>

                    <td className="py-4 px-4 font-extrabold text-emerald-400 text-xs">
                      ${Number(po.total_cost).toFixed(2)}
                    </td>

                    <td className="py-4 px-4">
                      <select
                        value={po.status}
                        onChange={(e) => handleUpdatePoStatus(po.id, e.target.value)}
                        className={`text-xs font-semibold uppercase tracking-wider py-1 px-2.5 rounded-lg border focus:outline-none cursor-pointer ${
                          po.status === 'received'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : po.status === 'ordered'
                            ? 'bg-brand-500/10 text-brand-300 border-brand-500/20'
                            : 'bg-slate-800 text-slate-300 border-slate-700'
                        }`}
                      >
                        <option value="draft">Draft</option>
                        <option value="ordered">Ordered</option>
                        <option value="received">Received (Restock!)</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>

                    <td className="py-4 px-6 text-right text-xs text-slate-400">
                      {po.expected_delivery ? `ETA: ${po.expected_delivery}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Suppliers Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {suppliers.map((sup) => (
            <div
              key={sup.id}
              className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-3 hover:border-slate-700 transition"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm truncate">{sup.name}</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {sup.status}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-400">
                {sup.contact_person && (
                  <p className="text-slate-300 font-medium">Contact: {sup.contact_person}</p>
                )}
                {sup.email && (
                  <div className="flex items-center space-x-1.5">
                    <Mail className="w-3 h-3 text-slate-500 shrink-0" />
                    <span className="truncate">{sup.email}</span>
                  </div>
                )}
                {sup.phone && (
                  <div className="flex items-center space-x-1.5">
                    <Phone className="w-3 h-3 text-slate-500 shrink-0" />
                    <span>{sup.phone}</span>
                  </div>
                )}
                <div className="flex items-center space-x-1.5 text-brand-400 font-semibold pt-1">
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>Avg. Lead Time: {sup.lead_time_days} days</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Supplier Modal */}
      {supplierModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-3xl p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setSupplierModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-4">Add Hardware Supplier</h2>

            <form onSubmit={handleSaveSupplier} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Company Name</label>
                <input
                  type="text"
                  required
                  value={supplierForm.name}
                  onChange={(e) => setSupplierForm({ ...supplierForm, name: e.target.value })}
                  placeholder="e.g. Apex Precision Acoustic Ltd"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Contact Person</label>
                  <input
                    type="text"
                    value={supplierForm.contact_person}
                    onChange={(e) => setSupplierForm({ ...supplierForm, contact_person: e.target.value })}
                    placeholder="David Vance"
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Lead Time (Days)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={supplierForm.lead_time_days}
                    onChange={(e) => setSupplierForm({ ...supplierForm, lead_time_days: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  value={supplierForm.email}
                  onChange={(e) => setSupplierForm({ ...supplierForm, email: e.target.value })}
                  placeholder="supplier@apexacoustics.com"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setSupplierModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-brand-500 text-white text-xs rounded-xl font-semibold hover:bg-brand-600"
                >
                  Save Supplier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create PO Modal */}
      {poModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-3xl p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setPoModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-4">Create Restock Purchase Order</h2>

            <form onSubmit={handleSavePo} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Supplier</label>
                <select
                  required
                  value={poForm.supplier_id}
                  onChange={(e) => setPoForm({ ...poForm, supplier_id: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Target Product</label>
                <select
                  required
                  value={poForm.product_id}
                  onChange={(e) => setPoForm({ ...poForm, product_id: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} (Current Stock: {p.stock})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Order Quantity</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={poForm.quantity}
                    onChange={(e) => setPoForm({ ...poForm, quantity: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Unit Cost ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={poForm.unit_cost}
                    onChange={(e) => setPoForm({ ...poForm, unit_cost: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Estimated Delivery Date</label>
                <input
                  type="date"
                  value={poForm.expected_delivery}
                  onChange={(e) => setPoForm({ ...poForm, expected_delivery: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setPoModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-brand-500 text-white text-xs rounded-xl font-semibold hover:bg-brand-600"
                >
                  Create Purchase Order
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuppliersPage;
