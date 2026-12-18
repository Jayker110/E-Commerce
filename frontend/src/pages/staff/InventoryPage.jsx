import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  Boxes,
  Edit2,
  Check,
  X,
  AlertTriangle,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
} from 'lucide-react';

export const InventoryPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Inline editing state
  const [editingId, setEditingId] = useState(null);
  const [editStockValue, setEditStockValue] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.getStaffProducts({
        search,
        low_stock: lowStockOnly ? 1 : 0,
        per_page: 50,
      });
      setProducts(res.data || []);
    } catch (err) {
      console.error('Failed to load inventory:', err);
      setToast({ type: 'error', message: 'Failed to load inventory.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [search, lowStockOnly]);

  const handleStartEdit = (product) => {
    setEditingId(product.id);
    setEditStockValue(product.stock.toString());
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditStockValue('');
  };

  const handleSaveStock = async (product) => {
    const newStock = parseInt(editStockValue, 10);
    if (isNaN(newStock) || newStock < 0) {
      setToast({ type: 'error', message: 'Please enter a valid non-negative number for stock.' });
      return;
    }

    setSavingId(product.id);
    try {
      const res = await api.updateStock(product.id, newStock);
      // Update local product list
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, stock: newStock } : p))
      );
      setToast({ type: 'success', message: res.message || 'Stock updated successfully!' });
      setEditingId(null);
    } catch (err) {
      console.error('Stock update failed:', err);
      const msg = err.response?.data?.message || 'Failed to update stock.';
      setToast({ type: 'error', message: msg });
    } finally {
      setSavingId(null);
    }
  };

  const handleKeyDown = (e, product) => {
    if (e.key === 'Enter') {
      handleSaveStock(product);
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Staff Inventory & Stock Management</h1>
        <p className="text-slate-400 text-sm mt-1">
          Perform inline updates on warehouse inventory. Stock changes synchronize immediately with the storefront.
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

      {/* Search & Low-Stock Toggle */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search by product name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <button
          onClick={() => setLowStockOnly(!lowStockOnly)}
          className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition ${
            lowStockOnly
              ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
          <span>Low Stock Only (&lt; 5)</span>
        </button>
      </div>

      {/* Inventory Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center p-12 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-500 mr-2" />
            <span>Loading inventory records...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <Boxes className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No inventory items matched your filter.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/40 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-6 font-semibold">Product</th>
                  <th className="py-3.5 px-4 font-semibold">Unit Price</th>
                  <th className="py-3.5 px-4 font-semibold">Current Stock (Click to edit)</th>
                  <th className="py-3.5 px-4 font-semibold">Inventory Alert</th>
                  <th className="py-3.5 px-6 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {products.map((product) => {
                  const isLow = product.stock < 5;
                  const isEditing = editingId === product.id;
                  const isSaving = savingId === product.id;

                  return (
                    <tr
                      key={product.id}
                      className={`transition ${
                        isLow
                          ? 'bg-amber-500/5 hover:bg-amber-500/10'
                          : 'hover:bg-slate-800/30'
                      }`}
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 rounded-lg bg-slate-950 overflow-hidden shrink-0 border border-slate-800">
                            {product.image_url ? (
                              <img
                                src={product.image_url}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[8px] text-slate-600">
                                None
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-white">{product.name}</p>
                            <p className="text-xs text-slate-500">{product.slug}</p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4 font-medium text-slate-300">
                        {product.price_formatted}
                      </td>

                      {/* Inline Editable Stock Column */}
                      <td className="py-4 px-4">
                        {isEditing ? (
                          <div className="flex items-center space-x-2 animate-in fade-in duration-150">
                            <input
                              type="number"
                              min="0"
                              value={editStockValue}
                              onChange={(e) => setEditStockValue(e.target.value)}
                              onKeyDown={(e) => handleKeyDown(e, product)}
                              autoFocus
                              className="w-24 px-3 py-1.5 bg-slate-950 border-2 border-emerald-500 rounded-lg text-white font-bold text-sm focus:outline-none"
                            />
                            <button
                              onClick={() => handleSaveStock(product)}
                              disabled={isSaving}
                              className="p-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold hover:bg-emerald-400 transition"
                              title="Save (Enter)"
                            >
                              {isSaving ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Check className="w-4 h-4" />
                              )}
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition"
                              title="Cancel (Esc)"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleStartEdit(product)}
                            className="group flex items-center space-x-2 px-3 py-1.5 rounded-lg hover:bg-slate-800/80 border border-transparent hover:border-slate-700 transition"
                            title="Click to inline-edit stock"
                          >
                            <span className="font-bold text-base text-white">
                              {product.stock}
                            </span>
                            <span className="text-xs text-slate-500">units</span>
                            <Edit2 className="w-3.5 h-3.5 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </button>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        {product.stock === 0 ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-red-500/15 text-red-400 border border-red-500/30">
                            Out of Stock
                          </span>
                        ) : isLow ? (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                            <AlertTriangle className="w-3 h-3 mr-1 text-amber-400" />
                            Low Stock Alert
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                            Adequate Level
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-6 text-right">
                        {!isEditing && (
                          <button
                            onClick={() => handleStartEdit(product)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 transition"
                          >
                            Edit Stock
                          </button>
                        )}
                      </td>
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

export default InventoryPage;
