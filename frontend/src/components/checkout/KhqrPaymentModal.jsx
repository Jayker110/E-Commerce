import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  X,
  Clock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  QrCode,
  ShieldCheck,
  FileText,
  Copy,
  Check,
} from 'lucide-react';

export const KhqrPaymentModal = ({
  order,
  khqrData,
  onPaymentSuccess,
  onClose,
  onViewInvoice,
}) => {
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [verifying, setVerifying] = useState(false);
  const [isPaid, setIsPaid] = useState(false);
  const [copiedMd5, setCopiedMd5] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  // Countdown timer
  useEffect(() => {
    if (isPaid) return;
    if (timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, isPaid]);

  // Automated Real-time Webhook / Settlement Poller (every 3s)
  useEffect(() => {
    if (isPaid || !order?.id) return;

    const poller = setInterval(async () => {
      try {
        const res = await api.getPaymentStatus(order.id);
        if (res.is_paid) {
          setIsPaid(true);
          if (onPaymentSuccess) {
            onPaymentSuccess(res.order);
          }
        }
      } catch (e) {
        // Silent polling error catch
      }
    }, 3000);

    return () => clearInterval(poller);
  }, [isPaid, order?.id, onPaymentSuccess]);

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleVerifyPayment = async () => {
    setVerifying(true);
    setErrorMsg(null);
    try {
      const res = await api.verifyKhqrPayment(order.id);
      if (res.status === 'paid') {
        setIsPaid(true);
        if (onPaymentSuccess) {
          onPaymentSuccess(res.order);
        }
      }
    } catch (err) {
      console.error('KHQR verification failed:', err);
      setErrorMsg('Could not verify payment yet. Please ensure you scanned the QR code in your Bakong app.');
    } finally {
      setVerifying(false);
    }
  };

  const handleCopyMd5 = () => {
    if (khqrData?.md5) {
      navigator.clipboard.writeText(khqrData.md5);
      setCopiedMd5(true);
      setTimeout(() => setCopiedMd5(false), 2000);
    }
  };

  // Generate QR image url via public API
  const qrString = khqrData?.khqr_string || `KHQR:USD:${order?.total}:${order?.invoice_number}`;
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&data=${encodeURIComponent(qrString)}&margin=10`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 max-w-sm sm:max-w-md w-full rounded-3xl overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-200">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 rounded-xl bg-slate-900/60 text-white/80 hover:text-white hover:bg-slate-900 transition backdrop-blur-sm"
        >
          <X className="w-5 h-5" />
        </button>

        {isPaid ? (
          /* Payment Success State */
          <div className="p-8 text-center space-y-5">
            <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-500/40 animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-1">
                Payment Confirmed
              </span>
              <h2 className="text-2xl font-extrabold text-white">Transaction Complete!</h2>
              <p className="text-xs text-slate-400 mt-2">
                Thank you! Your payment of <strong className="text-white">${Number(order.total).toFixed(2)} USD</strong> (៛{Number(order.amount_khr || order.total * 4100).toLocaleString()} KHR) has been credited.
              </p>
            </div>

            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl text-left space-y-1 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Invoice No:</span>
                <span className="font-mono font-bold text-white">{order.invoice_number}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Payment Method:</span>
                <span className="font-semibold text-emerald-400">KHQR (Bakong)</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Order Status:</span>
                <span className="font-semibold text-brand-400 uppercase">Processing</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => onViewInvoice && onViewInvoice(order.id)}
                className="w-full py-3 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-lg shadow-brand-500/20 transition flex items-center justify-center space-x-2"
              >
                <FileText className="w-4 h-4" />
                <span>View & Print Digital Invoice</span>
              </button>
              <button
                onClick={onClose}
                className="w-full py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs transition"
              >
                Return to Storefront
              </button>
            </div>
          </div>
        ) : (
          /* KHQR Scanning State */
          <div>
            {/* Bakong Red Header Banner */}
            <div className="bg-[#E1251B] p-5 text-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center p-1 shadow-md">
                  <div className="w-full h-full bg-[#E1251B] rounded-lg flex items-center justify-center font-black text-white text-xs tracking-tighter">
                    KHQR
                  </div>
                </div>
                <div>
                  <h3 className="font-black text-base tracking-wide leading-none">KHQR</h3>
                  <span className="text-[10px] text-white/90 font-medium tracking-tight">
                    Bakong National QR Payment
                  </span>
                </div>
              </div>

              {/* Countdown badge */}
              <div className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-black/20 text-white text-xs font-mono font-bold backdrop-blur-sm">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatTimer(timeLeft)}</span>
              </div>
            </div>

            {/* Modal Body */}
            <div className="p-6 sm:p-7 text-center space-y-4">
              <div>
                <p className="text-xs text-slate-400">Merchant Account</p>
                <h4 className="text-sm font-bold text-white tracking-tight">
                  {khqrData?.merchant_name || 'NovaStore Cambodia'}
                </h4>
              </div>

              {/* High-Definition QR Code Card */}
              <div className="bg-white p-4 rounded-3xl inline-block shadow-xl border-4 border-slate-100">
                <img
                  src={qrImageUrl}
                  alt="Bakong KHQR Code"
                  className="w-52 h-52 sm:w-56 sm:h-56 mx-auto object-contain rounded-xl"
                />
              </div>

              {/* Dual Currency Display */}
              <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-center space-y-1">
                <div className="text-2xl font-extrabold text-white tracking-tight">
                  ${Number(order?.total || 0).toFixed(2)}{' '}
                  <span className="text-xs font-bold text-brand-400">USD</span>
                </div>
                <div className="text-sm font-bold text-slate-400">
                  ≈ ៛{Number(order?.amount_khr || order?.total * 4100).toLocaleString()}{' '}
                  <span className="text-xs">KHR</span>
                </div>
              </div>

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Scan with <strong>Bakong</strong>, <strong>ABA Mobile</strong>, <strong>ACLEDA</strong>, <strong>Wing</strong>, or any Cambodian banking app.
              </p>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center space-x-2 text-left">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Verification Button */}
              <button
                onClick={handleVerifyPayment}
                disabled={verifying}
                className="w-full py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-extrabold text-sm shadow-lg shadow-emerald-500/20 transition flex items-center justify-center space-x-2 disabled:opacity-50"
              >
                {verifying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying with Bakong...</span>
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>I Have Completed Payment</span>
                  </>
                )}
              </button>

              <button
                onClick={onClose}
                className="text-xs text-slate-500 hover:text-slate-300 transition"
              >
                Cancel or Pay Later
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default KhqrPaymentModal;
