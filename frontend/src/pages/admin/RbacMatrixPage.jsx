import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  ShieldCheck,
  Plus,
  Edit2,
  Trash2,
  Check,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Lock,
  Sliders,
} from 'lucide-react';

export const RbacMatrixPage = () => {
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState(null);
  const [permissions, setPermissions] = useState({});
  const [modalOpen, setModalOpen] = useState(false);
  const [newRoleName, setNewRoleName] = useState('');
  const [newRoleDesc, setNewRoleDesc] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const modules = [
    { key: 'view_analytics', label: 'View Analytics & Store Revenue', category: 'Core Metrics' },
    { key: 'manage_products', label: 'Product Catalogue & Pricing CRUD', category: 'Inventory' },
    { key: 'manage_orders', label: 'Order Fulfillment & Status Progression', category: 'Orders' },
    { key: 'manage_customers', label: 'Customer Directory & Account Suspension', category: 'Customers' },
    { key: 'manage_discounts', label: 'Discounts, Promo Codes & Coupons', category: 'Marketing' },
    { key: 'manage_seo', label: 'SEO Metadata & URL 301/302 Redirects', category: 'Marketing' },
    { key: 'manage_staff', label: 'Staff Directory, Invites & Session Revocation', category: 'Security' },
    { key: 'manage_settings', label: 'Site Settings, Branding & Hero Layout', category: 'Storefront' },
    { key: 'manage_system', label: 'SQL Server Telemetry & Database Backups', category: 'Database' },
  ];

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const res = await api.getRoles();
      setRoles(res || []);
      if (res && res.length > 0 && !selectedRole) {
        setSelectedRole(res[0]);
        setPermissions(res[0].permissions || {});
      }
    } catch (err) {
      console.error('Failed to load RBAC roles:', err);
      setToast({ type: 'error', message: 'Failed to load custom roles matrix.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleSelectRole = (role) => {
    setSelectedRole(role);
    setPermissions(role.permissions || {});
  };

  const handleTogglePermission = (key) => {
    setPermissions((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSavePermissions = async () => {
    if (!selectedRole) return;
    setSubmitting(true);
    try {
      await api.updateRole(selectedRole.id, {
        permissions: permissions,
      });
      setToast({ type: 'success', message: `Permissions for '${selectedRole.name}' saved successfully.` });
      fetchRoles();
    } catch (err) {
      console.error('Save permissions error:', err);
      setToast({ type: 'error', message: 'Failed to save role permissions.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateRole = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const initialPermissions = {};
    modules.forEach((m) => {
      initialPermissions[m.key] = false;
    });

    try {
      const res = await api.createRole({
        name: newRoleName,
        description: newRoleDesc,
        permissions: initialPermissions,
      });
      setToast({ type: 'success', message: `Custom role '${newRoleName}' created!` });
      setModalOpen(false);
      setNewRoleName('');
      setNewRoleDesc('');
      fetchRoles();
      if (res.role) {
        setSelectedRole(res.role);
        setPermissions(res.role.permissions || {});
      }
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to create role.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRole = async (id) => {
    try {
      await api.deleteRole(id);
      setToast({ type: 'success', message: 'Role deleted.' });
      setSelectedRole(null);
      fetchRoles();
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to delete role.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Role-Based Access Control (RBAC) Matrix</h1>
          <p className="text-slate-400 text-sm mt-1">
            Configure granular module permissions ensuring staff members only access authorized store modules.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm shadow-lg shadow-brand-500/20 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Create Custom Role</span>
        </button>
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

      {loading ? (
        <div className="flex items-center justify-center p-12 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-brand-500 mr-2" />
          <span>Loading RBAC definitions...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Roles Selector Column */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Configured Roles ({roles.length})
            </h3>

            {/* System Roles Badge */}
            <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-2xl">
              <div className="flex items-center space-x-2">
                <Lock className="w-4 h-4 text-purple-400" />
                <span className="font-bold text-xs text-purple-300">Administrator (Root)</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">Superuser with immutable global CRUD permissions.</p>
            </div>

            <div className="space-y-2">
              {roles.map((r) => (
                <div
                  key={r.id}
                  onClick={() => handleSelectRole(r)}
                  className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                    selectedRole?.id === r.id
                      ? 'bg-brand-500/10 border-brand-500/40 shadow-sm'
                      : 'bg-slate-900 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div>
                    <p className="font-bold text-sm text-white">{r.name}</p>
                    <p className="text-xs text-slate-400 truncate max-w-[180px]">{r.description || 'Custom Role'}</p>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteRole(r.id);
                    }}
                    className="p-1 text-slate-500 hover:text-red-400 transition"
                    title="Delete Role"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Permissions Matrix Column */}
          <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6">
            {selectedRole ? (
              <>
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div>
                    <h2 className="text-lg font-bold text-white">{selectedRole.name} Matrix</h2>
                    <p className="text-xs text-slate-400">{selectedRole.description || 'Module-level authorization toggles.'}</p>
                  </div>

                  <button
                    onClick={handleSavePermissions}
                    disabled={submitting}
                    className="flex items-center space-x-1.5 px-5 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs shadow-lg shadow-brand-500/20 transition disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    <span>Save Matrix</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {modules.map((m) => {
                    const isGranted = !!permissions[m.key];

                    return (
                      <div
                        key={m.key}
                        onClick={() => handleTogglePermission(m.key)}
                        className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition ${
                          isGranted
                            ? 'bg-emerald-500/5 border-emerald-500/30'
                            : 'bg-slate-950/60 border-slate-800/80 hover:border-slate-700'
                        }`}
                      >
                        <div>
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                            {m.category}
                          </span>
                          <p className="font-semibold text-xs text-white mt-0.5">{m.label}</p>
                        </div>

                        <div
                          className={`w-6 h-6 rounded-lg flex items-center justify-center transition ${
                            isGranted ? 'bg-emerald-500 text-slate-950 font-bold' : 'bg-slate-800 text-transparent'
                          }`}
                        >
                          <Check className="w-4 h-4" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-slate-500">
                <Sliders className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">Select a role to configure permissions.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Create Custom Role Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-4">Create Custom Role</h2>

            <form onSubmit={handleCreateRole} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Role Title</label>
                <input
                  type="text"
                  required
                  value={newRoleName}
                  onChange={(e) => setNewRoleName(e.target.value)}
                  placeholder="e.g. Content & SEO Manager"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">Description / Responsibilities</label>
                <textarea
                  rows={3}
                  value={newRoleDesc}
                  onChange={(e) => setNewRoleDesc(e.target.value)}
                  placeholder="Manages store publications and promotional campaigns..."
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-brand-500 text-white text-xs rounded-xl font-semibold hover:bg-brand-600"
                >
                  Create Role
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default RbacMatrixPage;
