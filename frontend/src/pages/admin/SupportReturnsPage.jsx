import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  LifeBuoy,
  Search,
  MessageSquare,
  RotateCcw,
  DollarSign,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  Send,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';

export const SupportReturnsPage = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeTab, setTypeTab] = useState('all');
  const [statusTab, setStatusTab] = useState('all');
  const [search, setSearch] = useState('');

  // Selected ticket / Action state
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [ticketStatus, setTicketStatus] = useState('');
  const [ticketPriority, setTicketPriority] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Refund Modal state
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundNotes, setRefundNotes] = useState('');
  const [refunding, setRefunding] = useState(false);

  const [toast, setToast] = useState(null);

  const fetchTickets = async () => {
    setLoading(true);
    try {
      const res = await api.getSupportTickets({
        type: typeTab,
        status: statusTab,
        search,
      });
      setTickets(res.data || []);
    } catch (err) {
      console.error('Failed to load tickets:', err);
      setToast({ type: 'error', message: 'Failed to load support inquiries & RMA returns.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [typeTab, statusTab, search]);

  const handleOpenDetail = (t) => {
    setSelectedTicket(t);
    setAdminResponse(t.admin_response || '');
    setTicketStatus(t.status);
    setTicketPriority(t.priority);
  };

  const handleUpdateTicket = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;
    setSubmitting(true);
    try {
      const res = await api.updateSupportTicket(selectedTicket.id, {
        status: ticketStatus,
        priority: ticketPriority,
        admin_response: adminResponse,
      });
      setToast({ type: 'success', message: 'Ticket updated successfully.' });
      setSelectedTicket(res.ticket);
      fetchTickets();
    } catch (err) {
      console.error('Update ticket failed:', err);
      setToast({ type: 'error', message: 'Failed to update ticket.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleProcessRefund = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;
    setRefunding(true);
    try {
      const res = await api.processRefund(selectedTicket.id, {
        amount: refundAmount,
        notes: refundNotes,
      });
      setToast({ type: 'success', message: res.message });
      setRefundModalOpen(false);
      setSelectedTicket(res.ticket);
      setRefundAmount('');
      setRefundNotes('');
      fetchTickets();
    } catch (err) {
      console.error('Refund failed:', err);
      setToast({ type: 'error', message: 'Failed to issue refund.' });
    } finally {
      setRefunding(false);
    }
  };

  const typeTabs = [
    { value: 'all', label: 'All Inquiries & RMAs' },
    { value: 'inquiry', label: 'Customer Support' },
    { value: 'return_rma', label: 'RMA Returns' },
    { value: 'refund', label: 'Refund Requests' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight">Support & Returns Management</h1>
        <p className="text-slate-400 text-sm mt-1">
          Handle customer inquiries, generate RMA return authorizations, and issue order refunds.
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

      {/* Tabs & Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        {/* Type Tabs */}
        <div className="flex items-center space-x-1.5 p-1 bg-slate-900 border border-slate-800 rounded-2xl overflow-x-auto max-w-full">
          {typeTabs.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setTypeTab(tab.value)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                typeTab === tab.value
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search tickets / customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
      </div>

      {/* Tickets List */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center p-12 text-slate-400">
            <Loader2 className="w-6 h-6 animate-spin text-brand-500 mr-2" />
            <span>Loading support cases...</span>
          </div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-12 text-slate-500">
            <LifeBuoy className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No tickets found in this queue.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80">
            {tickets.map((ticket) => (
              <div
                key={ticket.id}
                onClick={() => handleOpenDetail(ticket)}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-800/30 cursor-pointer transition"
              >
                <div className="flex items-start space-x-4">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      ticket.type === 'return_rma'
                        ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        : ticket.type === 'refund'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                    }`}
                  >
                    {ticket.type === 'return_rma' ? (
                      <RotateCcw className="w-5 h-5" />
                    ) : ticket.type === 'refund' ? (
                      <DollarSign className="w-5 h-5" />
                    ) : (
                      <MessageSquare className="w-5 h-5" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-bold text-white text-sm">{ticket.subject}</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full uppercase font-bold border ${
                          ticket.status === 'open'
                            ? 'bg-red-500/10 text-red-400 border-red-500/20'
                            : ticket.status === 'in_progress'
                            ? 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                        }`}
                      >
                        {ticket.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      From <span className="text-slate-300 font-semibold">{ticket.customer_name}</span> ({ticket.customer_email})
                      {ticket.order_id && ` • Order #${ticket.order_id}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-4 justify-between md:justify-end">
                  <span
                    className={`text-xs px-2.5 py-1 rounded-lg uppercase font-semibold ${
                      ticket.priority === 'urgent' || ticket.priority === 'high'
                        ? 'bg-red-500/20 text-red-300'
                        : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    {ticket.priority} priority
                  </span>

                  <button className="text-xs font-semibold text-brand-400 hover:text-brand-300 flex items-center space-x-1">
                    <span>Inspect</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Ticket Detail & Action Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-2xl w-full rounded-3xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setSelectedTicket(null)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-slate-800 text-brand-300">
                Ticket #{selectedTicket.id} • {selectedTicket.type}
              </span>
              {selectedTicket.order_id && (
                <span className="text-xs text-slate-400 font-medium">
                  Linked to Order #{selectedTicket.order_id}
                </span>
              )}
            </div>

            <h2 className="text-xl font-bold text-white mb-2">{selectedTicket.subject}</h2>
            <p className="text-xs text-slate-400 mb-6">
              Submitted by <span className="text-slate-200 font-semibold">{selectedTicket.customer_name}</span> ({selectedTicket.customer_email}) on {new Date(selectedTicket.created_at).toLocaleString()}
            </p>

            {/* Customer Message Box */}
            <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 mb-6">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                Customer Statement
              </span>
              <p className="text-sm text-slate-200 whitespace-pre-wrap leading-relaxed">
                {selectedTicket.message}
              </p>
            </div>

            {/* If linked to an order, show line items */}
            {selectedTicket.order && (
              <div className="mb-6 bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-300 uppercase">
                    Linked Order Items (Total: ${Number(selectedTicket.order.total).toFixed(2)})
                  </span>
                  <button
                    onClick={() => {
                      setRefundAmount(selectedTicket.order.total.toString());
                      setRefundModalOpen(true);
                    }}
                    className="px-3 py-1 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 rounded-lg text-xs font-semibold transition"
                  >
                    Issue Order Refund
                  </button>
                </div>
                <div className="space-y-1.5">
                  {selectedTicket.order.items?.map((it) => (
                    <div key={it.id} className="text-xs text-slate-400 flex justify-between">
                      <span>{it.product?.name || 'Product'} × {it.quantity}</span>
                      <span className="font-semibold text-white">${Number(it.price * it.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Resolution Form */}
            <form onSubmit={handleUpdateTicket} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Ticket Status
                  </label>
                  <select
                    value={ticketStatus}
                    onChange={(e) => setTicketStatus(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                    Priority
                  </label>
                  <select
                    value={ticketPriority}
                    onChange={(e) => setTicketPriority(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Admin Response & RMA Instructions
                </label>
                <textarea
                  rows={4}
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  placeholder="Record customer resolution, RMA tracking number, or dispatch notes..."
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setSelectedTicket(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs rounded-xl font-semibold hover:bg-slate-700"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-brand-500 text-white text-xs rounded-xl font-semibold hover:bg-brand-600 flex items-center space-x-1.5"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Save Updates</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Refund Processing Modal */}
      {refundModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-2xl p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-white mb-1">Issue Order Refund</h3>
            <p className="text-xs text-slate-400 mb-4">
              Process monetary adjustment directly to customer for Order #{selectedTicket?.order_id}.
            </p>

            <form onSubmit={handleProcessRefund} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                  Refund Amount (USD)
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={refundAmount}
                  onChange={(e) => setRefundAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                  Refund Memo / Accounting Notes
                </label>
                <input
                  type="text"
                  value={refundNotes}
                  onChange={(e) => setRefundNotes(e.target.value)}
                  placeholder="e.g. Return shipping reimbursement or customer satisfaction discount"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="pt-2 flex space-x-3">
                <button
                  type="button"
                  onClick={() => setRefundModalOpen(false)}
                  className="flex-1 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={refunding}
                  className="flex-1 py-2 rounded-xl bg-emerald-500 text-white text-xs font-semibold hover:bg-emerald-600 flex items-center justify-center space-x-1"
                >
                  {refunding && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                  <span>Authorize Refund</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupportReturnsPage;
