import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  Printer,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Building2,
  Phone,
  Mail,
  Globe,
  QrCode,
  ShieldCheck,
} from 'lucide-react';

export const InvoiceModal = ({ orderId, invoiceData: initialData, onClose }) => {
  const [invoice, setInvoice] = useState(initialData || null);
  const [loading, setLoading] = useState(!initialData && !!orderId);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!initialData && orderId) {
      const fetchInvoice = async () => {
        setLoading(true);
        try {
          const res = await api.getInvoice(orderId);
          setInvoice(res);
        } catch (err) {
          console.error('Failed to load invoice:', err);
          setError('Could not load invoice data.');
        } finally {
          setLoading(false);
        }
      };
      fetchInvoice();
    }
  }, [orderId, initialData]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 max-w-3xl w-full rounded-3xl shadow-2xl overflow-hidden relative my-6">
        {/* Top Control Bar (Hidden when printing) */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between print:hidden">
          <div className="flex items-center space-x-2">
            <span className="font-mono text-xs font-bold text-white uppercase tracking-wider">
              Digital Invoice Preview
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-xs text-brand-400 font-bold">{invoice?.invoice_number}</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handlePrint}
              className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-xs shadow-md transition"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Invoice Printable Document Body */}
        {loading ? (
          <div className="p-16 flex flex-col items-center justify-center text-slate-400 space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-brand-500" />
            <p className="text-sm">Rendering digital invoice...</p>
          </div>
        ) : error ? (
          <div className="p-12 text-center text-red-400">
            <AlertCircle className="w-8 h-8 mx-auto mb-2" />
            <p className="text-sm">{error}</p>
          </div>
        ) : invoice ? (
          <div id="printable-invoice" className="p-6 sm:p-10 bg-slate-900 text-slate-100 print:bg-white print:text-black print:p-0">
            {/* Header / Brand & Meta */}
            <div className="flex flex-col sm:flex-row justify-between items-start gap-6 pb-8 border-b border-slate-800 print:border-neutral-300">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white font-black text-base print:bg-black print:text-white">
                    N
                  </div>
                  <h1 className="text-xl font-extrabold tracking-tight text-white print:text-black">
                    {invoice.company?.name || 'NovaStore Electronics'}
                  </h1>
                </div>

                <div className="space-y-0.5 text-xs text-slate-400 print:text-neutral-600">
                  <p>{invoice.company?.address}</p>
                  <p>VAT / TIN: <strong className="text-slate-300 print:text-black">{invoice.company?.vat_tin}</strong></p>
                  <p>Email: {invoice.company?.email} • Tel: {invoice.company?.phone}</p>
                </div>
              </div>

              <div className="sm:text-right space-y-1">
                <span className="text-[11px] font-bold text-slate-400 print:text-neutral-500 uppercase tracking-widest block">
                  Official Invoice
                </span>
                <p className="text-xl font-mono font-extrabold text-brand-400 print:text-black">
                  {invoice.invoice_number}
                </p>
                <p className="text-xs text-slate-400 print:text-neutral-600">
                  Issue Date: <strong className="text-slate-200 print:text-black">{invoice.issue_date}</strong>
                </p>

                {/* Paid Seal Badge */}
                <div className="pt-2">
                  {invoice.payment_status === 'paid' ? (
                    <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 print:border-emerald-600 print:text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>PAID & CONFIRMED</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-500/30 print:text-amber-700">
                      <span>PAYMENT PENDING</span>
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Bill To & Shipping Address */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-b border-slate-800 print:border-neutral-300 text-xs">
              <div>
                <span className="text-[10px] font-bold text-slate-400 print:text-neutral-500 uppercase tracking-wider block mb-1">
                  Billed & Shipped To:
                </span>
                <p className="text-sm font-bold text-white print:text-black">{invoice.customer?.name}</p>
                <p className="text-slate-400 print:text-neutral-600">{invoice.customer?.email}</p>
                {invoice.customer?.phone && (
                  <p className="text-slate-400 print:text-neutral-600">Tel: {invoice.customer?.phone}</p>
                )}
                <p className="text-slate-300 print:text-neutral-800 mt-1 whitespace-pre-line">
                  {invoice.customer?.shipping_address}
                </p>
              </div>

              <div className="sm:text-right space-y-1">
                <span className="text-[10px] font-bold text-slate-400 print:text-neutral-500 uppercase tracking-wider block mb-1">
                  Payment Summary:
                </span>
                <p className="text-slate-300 print:text-black">
                  Method: <strong className="text-white print:text-black uppercase">{invoice.payment_method === 'khqr' ? 'KHQR (Bakong National QR)' : invoice.payment_method}</strong>
                </p>
                {invoice.paid_at && (
                  <p className="text-slate-400 print:text-neutral-600">
                    Paid At: <strong className="text-slate-200 print:text-black">{invoice.paid_at}</strong>
                  </p>
                )}
              </div>
            </div>

            {/* Itemized Table */}
            <div className="py-6">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 print:border-neutral-300 text-slate-400 print:text-neutral-500 uppercase text-[10px] tracking-wider">
                    <th className="py-2.5 font-semibold">Description</th>
                    <th className="py-2.5 text-center font-semibold">Qty</th>
                    <th className="py-2.5 text-right font-semibold">Unit Price</th>
                    <th className="py-2.5 text-right font-semibold">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 print:divide-neutral-200">
                  {invoice.items?.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 font-semibold text-white print:text-black flex items-center space-x-3">
                        {item.image && (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-8 h-8 rounded-lg object-cover bg-slate-950 print:hidden"
                          />
                        )}
                        <span>{item.name}</span>
                      </td>
                      <td className="py-3 text-center text-slate-300 print:text-neutral-800">
                        {item.quantity}
                      </td>
                      <td className="py-3 text-right text-slate-400 print:text-neutral-600">
                        {item.unit_price_formatted}
                      </td>
                      <td className="py-3 text-right font-bold text-white print:text-black">
                        {item.subtotal_formatted}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Financial Breakdown Summary */}
            <div className="pt-4 border-t border-slate-800 print:border-neutral-300 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs">
              <div className="text-[11px] text-slate-400 print:text-neutral-600 space-y-1">
                <p>Thank you for choosing NovaStore Electronics!</p>
                <p>For warranty or support inquiries, contact <strong>support@novastore.io</strong></p>
              </div>

              <div className="w-full sm:w-64 space-y-1.5 text-right">
                <div className="flex justify-between text-slate-400 print:text-neutral-600">
                  <span>Subtotal:</span>
                  <span>${Number(invoice.financials?.subtotal || 0).toFixed(2)}</span>
                </div>

                {invoice.financials?.discount_amount > 0 && (
                  <div className="flex justify-between text-emerald-400 font-semibold">
                    <span>Discount ({invoice.financials?.discount_code}):</span>
                    <span>-${Number(invoice.financials?.discount_amount).toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between text-slate-400 print:text-neutral-600">
                  <span>Tax / VAT (0%):</span>
                  <span>$0.00</span>
                </div>

                <div className="pt-2 border-t border-slate-800 print:border-neutral-400 flex justify-between items-baseline">
                  <span className="font-extrabold text-sm text-white print:text-black">Total (USD):</span>
                  <span className="font-mono font-black text-xl text-brand-400 print:text-black">
                    {invoice.financials?.total_usd_formatted}
                  </span>
                </div>

                <div className="flex justify-between text-[11px] text-slate-400 print:text-neutral-700">
                  <span>Total (KHR):</span>
                  <span className="font-bold">{invoice.financials?.total_khr_formatted}</span>
                </div>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default InvoiceModal;
