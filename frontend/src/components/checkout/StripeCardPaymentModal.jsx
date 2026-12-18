import React, { useState, useEffect } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import { api } from '../../api/client';
import {
  X,
  CreditCard,
  Lock,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ShieldCheck,
  FileText,
  Sparkles,
} from 'lucide-react';

const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      color: '#f8fafc',
      fontFamily: 'Inter, system-ui, sans-serif',
      fontSmoothing: 'antialiased',
      fontSize: '15px',
      '::placeholder': {
        color: '#64748b',
      },
    },
    invalid: {
      color: '#f87171',
      iconColor: '#f87171',
    },
  },
};

const CardCheckoutForm = ({
  order,
  stripeData,
  onSuccess,
  onClose,
  onViewInvoice,
}) => {
  const stripe = useStripe();
  const elements = useElements();

  const [processing, setProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [isPaid, setIsPaid] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) {
      // In sandbox mode or Stripe JS loading
      return handleSimulatedSubmit();
    }

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) return;

    setProcessing(true);
    setErrorMessage(null);

    try {
      // If simulated fallback client secret
      if (stripeData?.sandbox_mode && stripeData?.client_secret?.startsWith('pi_sim_')) {
        const verifyRes = await api.verifyPayment(order.id, {
          payment_intent_id: stripeData.payment_intent_id,
        });

        if (verifyRes.status === 'paid') {
          setIsPaid(true);
          setConfirmedOrder(verifyRes.order || order);
          if (onSuccess) onSuccess(verifyRes.order || order);
        }
        return;
      }

      // Real Stripe Confirm Card Payment (Handles 3D Secure / SCA automatically)
      const result = await stripe.confirmCardPayment(stripeData.client_secret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: order.effective_customer_name || order.customer_name,
            email: order.effective_customer_email || order.customer_email,
            phone: order.customer_phone || undefined,
            address: {
              line1: order.shipping_address || 'Phnom Penh',
            },
          },
        },
      });

      if (result.error) {
        setErrorMessage(result.error.message || 'Payment authentication failed.');
      } else if (result.paymentIntent && result.paymentIntent.status === 'succeeded') {
        // Backend confirmation & audit log
        const verifyRes = await api.verifyPayment(order.id, {
          payment_intent_id: result.paymentIntent.id,
        });

        setIsPaid(true);
        const finalOrder = verifyRes.order || { ...order, payment_status: 'paid' };
        setConfirmedOrder(finalOrder);
        if (onSuccess) onSuccess(finalOrder);
      }
    } catch (err) {
      console.error('Stripe payment confirmation error:', err);
      setErrorMessage(
        err.response?.data?.message || err.message || 'An unexpected error occurred during card processing.'
      );
    } finally {
      setProcessing(false);
    }
  };

  const handleSimulatedSubmit = async () => {
    setProcessing(true);
    setErrorMessage(null);
    try {
      const verifyRes = await api.verifyPayment(order.id, {
        payment_intent_id: stripeData?.payment_intent_id || `pi_sim_${order.id}`,
      });

      setIsPaid(true);
      const finalOrder = verifyRes.order || { ...order, payment_status: 'paid' };
      setConfirmedOrder(finalOrder);
      if (onSuccess) onSuccess(finalOrder);
    } catch (err) {
      setErrorMessage('Could not complete simulated payment.');
    } finally {
      setProcessing(false);
    }
  };

  if (isPaid) {
    return (
      <div className="p-8 text-center space-y-5 animate-in fade-in zoom-in-95 duration-200">
        <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto border-2 border-emerald-500/40 animate-bounce">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div>
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-1">
            Card Charged Successfully
          </span>
          <h2 className="text-2xl font-extrabold text-white">Payment Confirmed!</h2>
          <p className="text-xs text-slate-400 mt-2">
            Your card has been charged <strong className="text-white">${Number(order.total).toFixed(2)} USD</strong>.
          </p>
        </div>

        <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl text-left space-y-1 text-xs">
          <div className="flex justify-between text-slate-400">
            <span>Invoice No:</span>
            <span className="font-mono font-bold text-white">{order.invoice_number}</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Payment Method:</span>
            <span className="font-semibold text-brand-400">Credit / Debit Card (Stripe)</span>
          </div>
          <div className="flex justify-between text-slate-400">
            <span>Order Status:</span>
            <span className="font-semibold text-emerald-400 uppercase">Processing</span>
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
    );
  }

  return (
    <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-5">
      <div>
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs text-slate-400 font-medium">Order Total Due</span>
          <span className="text-xs px-2 py-0.5 rounded-md font-mono font-bold bg-brand-500/15 text-brand-400 border border-brand-500/20">
            {order.invoice_number}
          </span>
        </div>
        <div className="text-3xl font-black text-white">
          ${Number(order?.total || 0).toFixed(2)}{' '}
          <span className="text-xs font-bold text-slate-400">USD</span>
        </div>
      </div>

      {/* Stripe Card Input Container */}
      <div className="space-y-2">
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center justify-between">
          <span>Card Information</span>
          <span className="text-[10px] text-slate-500 font-normal">Visa, MC, Amex, JCB</span>
        </label>

        <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/30 transition shadow-inner">
          <CardElement options={CARD_ELEMENT_OPTIONS} />
        </div>
      </div>

      {/* Security notice */}
      <div className="flex items-center space-x-2 text-[11px] text-slate-400">
        <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span>End-to-end encrypted with 256-bit SSL & Stripe PCI-DSS Level 1.</span>
      </div>

      {errorMessage && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Pay CTA */}
      <button
        type="submit"
        disabled={processing}
        className="w-full py-3.5 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white font-extrabold text-sm shadow-xl shadow-brand-500/25 transition flex items-center justify-center space-x-2 disabled:opacity-50"
      >
        {processing ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Authorizing Card...</span>
          </>
        ) : (
          <>
            <ShieldCheck className="w-4 h-4" />
            <span>Pay ${Number(order?.total || 0).toFixed(2)} USD</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={onClose}
        className="w-full text-center text-xs text-slate-500 hover:text-slate-300 transition"
      >
        Cancel & Review Cart
      </button>
    </form>
  );
};

export const StripeCardPaymentModal = ({
  order,
  stripeData,
  onPaymentSuccess,
  onClose,
  onViewInvoice,
}) => {
  const [stripePromise, setStripePromise] = useState(null);

  useEffect(() => {
    const key = stripeData?.publishable_key || 'pk_test_sample_key';
    if (key && !key.startsWith('pk_test_sample')) {
      setStripePromise(loadStripe(key));
    } else {
      // Fallback sandbox load
      setStripePromise(loadStripe('pk_test_TYooMQauvdEDq54NiTphI7jx'));
    }
  }, [stripeData]);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-3xl overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-brand-950/50 p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-brand-500/20 text-brand-400 border border-brand-500/30 flex items-center justify-center shadow-md">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base tracking-tight">
                Secure Card Checkout
              </h3>
              <div className="flex items-center space-x-1.5 text-[11px] text-slate-400">
                <ShieldCheck className="w-3 h-3 text-emerald-400" />
                <span>Powered by Stripe Payments</span>
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {stripePromise && (
          <Elements stripe={stripePromise}>
            <CardCheckoutForm
              order={order}
              stripeData={stripeData}
              onSuccess={onPaymentSuccess}
              onClose={onClose}
              onViewInvoice={onViewInvoice}
            />
          </Elements>
        )}
      </div>
    </div>
  );
};

export default StripeCardPaymentModal;
