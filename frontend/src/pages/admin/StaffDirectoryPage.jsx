import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  UserCheck,
  Plus,
  Shield,
  Key,
  LogOut,
  Mail,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Copy,
  Check,
  Send,
  Lock,
} from 'lucide-react';

export const StaffDirectoryPage = () => {
  const [activeTab, setActiveTab] = useState('staff'); // 'staff' or 'invites'
  const [staffList, setStaffList] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);

  // Invite Modal
  const [inviteModalOpen, setInviteModalOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('staff');
  const [generatedLink, setGeneratedLink] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Password reset state
  const [resetModalUser, setResetModalUser] = useState(null);
  const [tempPass, setTempPass] = useState('');

  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [staffRes, invRes] = await Promise.all([
        api.getStaffList(),
        api.getStaffInvitations(),
      ]);
      setStaffList(staffRes || []);
      setInvitations(invRes || []);
    } catch (err) {
      console.error('Failed to load staff management data:', err);
      setToast({ type: 'error', message: 'Failed to load staff directory.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleSendInvite = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.sendStaffInvitation({
        email: inviteEmail,
        role: inviteRole,
      });
      setGeneratedLink(res.invite_url);
      setToast({ type: 'success', message: 'Invitation link generated!' });
      fetchData();
    } catch (err) {
      console.error('Invite error:', err);
      const msg = err.response?.data?.message || 'Failed to send invitation.';
      setToast({ type: 'error', message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRevokeSessions = async (user) => {
    try {
      await api.revokeStaffSessions(user.id);
      setToast({ type: 'success', message: `Revoked all active login sessions for ${user.name}.` });
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to revoke sessions.' });
    }
  };

  const handleResetPassword = async () => {
    if (!resetModalUser) return;
    setSubmitting(true);
    try {
      const res = await api.resetStaffPassword(resetModalUser.id, {});
      setTempPass(res.temporary_password);
      setToast({ type: 'success', message: 'Staff credentials generated successfully.' });
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to reset password.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelInvite = async (id) => {
    try {
      await api.cancelStaffInvitation(id);
      setToast({ type: 'success', message: 'Invitation cancelled.' });
      fetchData();
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to cancel invite.' });
    }
  };

  const copyLink = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Staff & Team Management</h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage authorized staff members, revoke active sessions, and send token-based onboarding invites.
          </p>
        </div>

        <button
          onClick={() => {
            setGeneratedLink('');
            setInviteEmail('');
            setInviteRole('staff');
            setInviteModalOpen(true);
          }}
          className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm shadow-lg shadow-brand-500/20 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Invite New Staff</span>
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

      {/* Tabs */}
      <div className="flex items-center space-x-2 p-1 bg-slate-900 border border-slate-800 rounded-2xl max-w-fit">
        <button
          onClick={() => setActiveTab('staff')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'staff'
              ? 'bg-brand-500 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Shield className="w-3.5 h-3.5" />
          <span>Staff Directory ({staffList.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('invites')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'invites'
              ? 'bg-brand-500 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          <span>Pending Invitations ({invitations.length})</span>
        </button>
      </div>

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center p-12 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-brand-500 mr-2" />
          <span>Loading team members...</span>
        </div>
      ) : activeTab === 'staff' ? (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/40 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-6 font-semibold">Staff Member</th>
                  <th className="py-3.5 px-4 font-semibold">Assigned Role</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Last Login</th>
                  <th className="py-3.5 px-6 text-right font-semibold">Security Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {staffList.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-800/30 transition">
                    <td className="py-4 px-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-500 to-indigo-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-semibold text-white">{user.name}</p>
                          <p className="text-xs text-slate-400">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider border ${
                          user.role === 'admin'
                            ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                            : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {user.status || 'active'}
                      </span>
                    </td>

                    <td className="py-4 px-4 text-xs text-slate-400">
                      {user.last_login_at
                        ? new Date(user.last_login_at).toLocaleString()
                        : 'Active Today'}
                    </td>

                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => handleRevokeSessions(user)}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 transition"
                        title="Force logout on all devices"
                      >
                        Revoke Sessions
                      </button>
                      <button
                        onClick={() => {
                          setResetModalUser(user);
                          setTempPass('');
                        }}
                        className="px-2.5 py-1 rounded-lg text-xs font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 transition"
                      >
                        Reset Password
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Invitations Table */
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/40 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-6 font-semibold">Invited Email</th>
                  <th className="py-3.5 px-4 font-semibold">Target Role</th>
                  <th className="py-3.5 px-4 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold">Expires On</th>
                  <th className="py-3.5 px-6 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {invitations.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-800/30 transition">
                    <td className="py-4 px-6 font-semibold text-white text-xs">
                      {inv.email}
                    </td>
                    <td className="py-4 px-4 uppercase text-xs font-bold text-brand-400">
                      {inv.role}
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-400">
                      {new Date(inv.expires_at).toLocaleDateString()}
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleCancelInvite(inv.id)}
                        className="text-xs text-red-400 hover:text-red-300 font-semibold"
                      >
                        Cancel Invitation
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invite Staff Modal */}
      {inviteModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setInviteModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-2">Invite Staff Member</h2>
            <p className="text-xs text-slate-400 mb-5">
              Generate a secure onboarding token. The user will set their own password upon joining.
            </p>

            <form onSubmit={handleSendInvite} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                  Team Member Email
                </label>
                <input
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="colleague@company.com"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                  Assigned Access Role
                </label>
                <select
                  value={inviteRole}
                  onChange={(e) => setInviteRole(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="staff">Staff (Fulfillment & Inventory Ops)</option>
                  <option value="admin">Administrator (Full Access)</option>
                </select>
              </div>

              {generatedLink && (
                <div className="p-3.5 bg-slate-950 border border-emerald-500/30 rounded-xl space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">Onboarding Link</span>
                  <div className="flex items-center space-x-2">
                    <input
                      readOnly
                      value={generatedLink}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs font-mono text-emerald-400 truncate"
                    />
                    <button
                      type="button"
                      onClick={() => copyLink(generatedLink)}
                      className="p-2 bg-emerald-500 text-slate-950 rounded-lg font-bold hover:bg-emerald-400 shrink-0"
                    >
                      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setInviteModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs rounded-xl font-semibold"
                >
                  {generatedLink ? 'Done' : 'Cancel'}
                </button>
                {!generatedLink && (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2 bg-brand-500 text-white text-xs rounded-xl font-semibold hover:bg-brand-600 flex items-center space-x-1"
                  >
                    {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                    <span>Generate Invitation</span>
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Password Reset Modal */}
      {resetModalUser && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-2">Reset Staff Password</h3>
            <p className="text-xs text-slate-400 mb-4">
              Create an encrypted password for <span className="text-white font-semibold">{resetModalUser.name}</span>.
            </p>

            {tempPass ? (
              <div className="bg-slate-950 border border-emerald-500/30 p-4 rounded-xl mb-6">
                <span className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Generated Password</span>
                <p className="text-lg font-mono font-bold text-emerald-400 select-all">{tempPass}</p>
                <span className="text-[10px] text-slate-500 block mt-1">Copy and share securely with the staff member.</span>
              </div>
            ) : (
              <p className="text-xs text-slate-500 mb-6 bg-slate-950 p-3 rounded-xl border border-slate-800">
                A 12-character high-entropy password will be generated.
              </p>
            )}

            <div className="flex space-x-3">
              <button
                onClick={() => {
                  setResetModalUser(null);
                  setTempPass('');
                }}
                className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
              >
                {tempPass ? 'Close' : 'Cancel'}
              </button>
              {!tempPass && (
                <button
                  onClick={handleResetPassword}
                  disabled={submitting}
                  className="flex-1 py-2 rounded-xl bg-brand-500 text-white text-xs font-semibold hover:bg-brand-600 flex items-center justify-center"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                  <span>Generate Key</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StaffDirectoryPage;
