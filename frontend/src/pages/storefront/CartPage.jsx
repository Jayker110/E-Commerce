import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../api/client';
import KhqrPaymentModal from '../../components/checkout/KhqrPaymentModal';
import StripeCardPaymentModal from '../../components/checkout/StripeCardPaymentModal';
import InvoiceModal from '../../components/common/InvoiceModal';
import {
  Trash2,
  ShoppingBag,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  Tag,
  CreditCard,
  QrCode,
  DollarSign,
  Loader2,
  FileText,
  AlertCircle,
  Truck,
  Sparkles,
} from 'lucide-react';

export const CartPage = () => {
  const { cart, removeFromCart, updateCartQuantity, clearCart, cartTotal, user } = useAuth();

  // Checkout Form State
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerEmail, setCustomerEmail] = useState(user?.email || '');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('khqr');

  // Promo Code State
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(null);
  const [validatingPromo, setValidatingPromo] = useState(false);
  const [promoError, setPromoError] = useState(null);

  // Order Submission State
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [activeOrder, setActiveOrder] = useState(null);
  const [activeKhqrData, setActiveKhqrData] = useState(null);
  const [activeStripeData, setActiveStripeData] = useState(null);
  const [showKhqrModal, setShowKhqrModal] = useState(false);
  const [showStripeModal, setShowStripeModal] = useState(false);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [orderComplete, setOrderComplete] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);

  // Calculate financials
  const discountAmount = appliedDiscount ? appliedDiscount.discount_amount : 0;
  const finalTotal = Math.max(0, cartTotal - discountAmount);
  const finalKhr = Math.round(finalTotal * 4100);

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    if (!promoCodeInput.trim()) return;

    setValidatingPromo(true);
    setPromoError(null);
    try {
      const res = await api.validateDiscount({
        code: promoCodeInput.trim(),
        subtotal: cartTotal,
      });
      if (res.valid) {
        setAppliedDiscount(res);
      }
    } catch (err) {
      console.error('Promo error:', err);
      const msg = err.response?.data?.message || 'Invalid or ineligible coupon code.';
      setPromoError(msg);
      setAppliedDiscount(null);
    } finally {
      setValidatingPromo(false);
    }
  };

  const handleRemovePromo = () => {
    setAppliedDiscount(null);
    setPromoCodeInput('');
    setPromoError(null);
  };

  const handleSubmitCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    setSubmittingOrder(true);
    setErrorMessage(null);

    const payload = {
      items: cart.map((it) => ({ product_id: it.id, quantity: it.quantity })),
      customer_name: customerName,
      customer_email: customerEmail,
      customer_phone: customerPhone,
      shipping_address: shippingAddress,
      payment_method: paymentMethod,
      discount_code: appliedDiscount?.code || null,
    };

    try {
      const res = await api.checkout(payload);
      setActiveOrder(res.order);

      if (paymentMethod === 'khqr' && res.khqr) {
        setActiveKhqrData(res.khqr);
        setShowKhqrModal(true);
      } else if (paymentMethod === 'card' && res.stripe) {
        setActiveStripeData(res.stripe);
        setShowStripeModal(true);
      } else {
        // Direct order completion (COD)
        setOrderComplete(true);
      }

      clearCart();
    } catch (err) {
      console.error('Checkout error:', err);
      const msg = err.response?.data?.message || 'Checkout failed. Please check your details and try again.';
      setErrorMessage(msg);
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleKhqrSuccess = (confirmedOrder) => {
    setActiveOrder(confirmedOrder);
    setOrderComplete(true);
  };

  const handleStripeSuccess = (confirmedOrder) => {
    setActiveOrder(confirmedOrder);
    setOrderComplete(true);
  };

  if (orderComplete && activeOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center animate-in fade-in zoom-in-95 duration-200">
        <div className="w-20 h-20 bg-emerald-500/15 text-emerald-400 rounded-3xl flex items-center justify-center mx-auto mb-6 border-2 border-emerald-500/30 shadow-xl shadow-emerald-500/10">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block mb-1">
          Order Placed Successfully
        </span>
        <h2 className="text-3xl font-extrabold text-white mb-2">Thank You for Your Order!</h2>
        <p className="text-slate-400 text-sm mb-6 max-w-md mx-auto leading-relaxed">
          Order reference <strong className="text-white font-mono">#{activeOrder.id}</strong> has been logged into our fulfillment queue. An automated confirmation receipt has been dispatched.
        </p>

        {/* Invoice Summary Card */}
        <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-3xl text-left space-y-3 mb-8 shadow-xl">
          <div className="flex justify-between items-center pb-3 border-b border-slate-800">
            <div>
              <span className="text-[10px] text-slate-500 uppercase font-bold block">Invoice Number</span>
              <span className="font-mono font-bold text-white text-base">{activeOrder.invoice_number}</span>
            </div>
            <span
              className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase border ${
                activeOrder.payment_status === 'paid'
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
              }`}
            >
              {activeOrder.payment_status === 'paid' ? 'PAID' : 'PAYMENT PENDING'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 text-xs pt-1">
            <div>
              <span className="text-slate-500 block">Payment Method</span>
              <span className="font-semibold text-slate-200 uppercase">
                {activeOrder.payment_method === 'khqr' ? 'KHQR (Bakong National QR)' : activeOrder.payment_method}
              </span>
            </div>
            <div className="text-right">
              <span className="text-slate-500 block">Total Paid / Due</span>
              <span className="font-extrabold text-white text-sm">
                ${Number(activeOrder.total).toFixed(2)} USD (៛{Number(activeOrder.amount_khr || activeOrder.total * 4100).toLocaleString()})
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            onClick={() => setShowInvoiceModal(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-bold text-sm shadow-xl shadow-brand-500/20 transition"
          >
            <FileText className="w-4 h-4" />
            <span>View & Print Official Invoice</span>
          </button>
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition"
          >
            <span>Continue Shopping</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {showInvoiceModal && (
          <InvoiceModal
            orderId={activeOrder.id}
            onClose={() => setShowInvoiceModal(false)}
          />
        )}
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 bg-slate-900 text-slate-500 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-slate-800">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Your Cart is Empty</h2>
        <p className="text-slate-400 text-sm mb-8">
          Explore our collection of flagship audio gear, titanium accessories, and mechanical keyboards.
        </p>
        <Link
          to="/"
          className="inline-flex items-center space-x-2 px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm transition shadow-lg shadow-brand-500/20"
        >
          <span>Browse Products</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-extrabold text-white tracking-tight mb-8">
        Checkout & Secure Payment
      </h1>

      {errorMessage && (
        <div className="p-4 mb-6 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-300 text-sm flex items-center space-x-3">
          <AlertCircle className="w-5 h-5 shrink-0 text-red-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmitCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Cart items & Customer Shipping Details (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Cart items list */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-2">
              Cart Items ({cart.length})
            </h2>

            <div className="divide-y divide-slate-800/80">
              {cart.map((item) => (
                <div key={item.id} className="py-3.5 flex items-center space-x-4">
                  <div className="w-16 h-16 bg-slate-950 rounded-xl overflow-hidden shrink-0 border border-slate-800">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-[10px] text-slate-600">
                        No image
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-semibold text-white truncate">{item.name}</h3>
                    <p className="text-brand-400 font-bold text-xs">
                      ${Number(item.price).toFixed(2)}
                    </p>
                    <div className="flex items-center space-x-3 mt-1.5">
                      <div className="flex items-center border border-slate-700/80 rounded-lg bg-slate-950 overflow-hidden">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                          className="px-2 py-0.5 text-slate-400 hover:text-white text-xs"
                        >
                          -
                        </button>
                        <span className="px-2 text-xs font-semibold text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                          className="px-2 py-0.5 text-slate-400 hover:text-white text-xs"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-xs text-red-400 hover:text-red-300"
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="text-right font-bold text-white text-sm">
                    ${(item.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Customer & Shipping Details Form */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-7 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-2 flex items-center space-x-2">
              <Truck className="w-4 h-4 text-brand-400" />
              <span>Shipping & Customer Details</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Alex Johnson"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">
                  Email Address (for Invoice receipt) *
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">
                Contact Phone Number
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+855 12 345 678"
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">
                Delivery / Shipping Address *
              </label>
              <textarea
                rows={3}
                required
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Street address, building, apartment, city, postal code..."
                className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Right Column: Payment Method & Order Summary (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Payment Method Selector */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider mb-2">
              Select Payment Method
            </h2>

            {/* Option 1: KHQR Bakong */}
            <div
              onClick={() => setPaymentMethod('khqr')}
              className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                paymentMethod === 'khqr'
                  ? 'bg-red-500/10 border-[#E1251B] shadow-md shadow-red-500/10'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-[#E1251B] text-white font-black flex items-center justify-center text-xs shrink-0 shadow-sm">
                  KHQR
                </div>
                <div>
                  <div className="flex items-center space-x-2">
                    <p className="font-bold text-xs text-white">KHQR (Bakong National QR)</p>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-[#E1251B] text-white">
                      Recommended
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Scan with Bakong, ABA, ACLEDA, Wing, or any bank
                  </p>
                </div>
              </div>

              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  paymentMethod === 'khqr' ? 'border-[#E1251B] bg-[#E1251B]' : 'border-slate-600'
                }`}
              >
                {paymentMethod === 'khqr' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
              </div>
            </div>

            {/* Option 2: Credit Card */}
            <div
              onClick={() => setPaymentMethod('card')}
              className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                paymentMethod === 'card'
                  ? 'bg-brand-500/10 border-brand-500'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-slate-800 text-brand-400 flex items-center justify-center shrink-0">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-xs text-white">Credit / Debit Card</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Visa, Mastercard, UnionPay</p>
                </div>
              </div>

              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  paymentMethod === 'card' ? 'border-brand-500 bg-brand-500' : 'border-slate-600'
                }`}
              >
                {paymentMethod === 'card' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
              </div>
            </div>

            {/* Option 3: COD */}
            <div
              onClick={() => setPaymentMethod('cod')}
              className={`p-4 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                paymentMethod === 'cod'
                  ? 'bg-brand-500/10 border-brand-500'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-slate-800 text-emerald-400 flex items-center justify-center shrink-0">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-xs text-white">Cash on Delivery (COD)</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Pay in cash upon courier delivery</p>
                </div>
              </div>

              <div
                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                  paymentMethod === 'cod' ? 'border-brand-500 bg-brand-500' : 'border-slate-600'
                }`}
              >
                {paymentMethod === 'cod' && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
              </div>
            </div>
          </div>

          {/* Promo Code Card */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-3">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-1.5">
              <Tag className="w-4 h-4 text-brand-400" />
              <span>Promo Code / Discount</span>
            </h2>

            {appliedDiscount ? (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="font-mono font-bold text-emerald-300 text-xs tracking-wider">
                    {appliedDiscount.code} APPLIED
                  </span>
                  <p className="text-[11px] text-emerald-400/90 mt-0.5">
                    {appliedDiscount.description || `${appliedDiscount.value}% off savings`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleRemovePromo}
                  className="text-xs text-red-400 hover:text-red-300 font-semibold"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={promoCodeInput}
                    onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                    placeholder="e.g. SUMMER20 or WELCOME10"
                    className="flex-1 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    disabled={validatingPromo}
                    className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs rounded-xl transition"
                  >
                    {validatingPromo ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
                  </button>
                </div>

                {promoError && (
                  <p className="text-xs text-red-400 mt-2">{promoError}</p>
                )}
              </div>
            )}
          </div>

          {/* Order Summary Financials */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider border-b border-slate-800 pb-3">
              Order Financial Summary
            </h2>

            <div className="space-y-2.5 text-xs text-slate-400">
              <div className="flex justify-between">
                <span>Cart Subtotal</span>
                <span className="text-white font-medium">${cartTotal.toFixed(2)} USD</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-400 font-semibold">
                  <span>Discount ({appliedDiscount.code})</span>
                  <span>-${discountAmount.toFixed(2)} USD</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Shipping Fee</span>
                <span className="text-emerald-400 font-semibold">FREE (Express)</span>
              </div>

              <div className="flex justify-between">
                <span>VAT / Taxes (0%)</span>
                <span className="text-slate-300">$0.00</span>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-3 space-y-1">
              <div className="flex justify-between items-baseline">
                <span className="font-extrabold text-sm text-white">Grand Total (USD):</span>
                <span className="text-2xl font-black text-brand-400">
                  ${finalTotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-slate-400">
                <span>Estimated in KHR:</span>
                <span className="font-bold text-slate-300">≈ ៛{finalKhr.toLocaleString()} KHR</span>
              </div>
            </div>

            {/* Place Order CTA */}
            <button
              type="submit"
              disabled={submittingOrder}
              className={`w-full py-4 px-4 rounded-2xl font-black text-sm shadow-xl transition flex items-center justify-center space-x-2 ${
                paymentMethod === 'khqr'
                  ? 'bg-[#E1251B] hover:bg-red-700 text-white shadow-red-500/20'
                  : 'bg-brand-500 hover:bg-brand-600 text-white shadow-brand-500/20'
              }`}
            >
              {submittingOrder ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing Order...</span>
                </>
              ) : paymentMethod === 'khqr' ? (
                <>
                  <QrCode className="w-4 h-4" />
                  <span>Pay with KHQR (${finalTotal.toFixed(2)})</span>
                </>
              ) : (
                <>
                  <span>Place Order (${finalTotal.toFixed(2)})</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex items-center justify-center space-x-2 text-[11px] text-slate-500 pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Instant Digital Invoice & Bank Encryption</span>
            </div>
          </div>
        </div>
      </form>

      {/* KHQR Modal Overlay */}
      {showKhqrModal && activeOrder && (
        <KhqrPaymentModal
          order={activeOrder}
          khqrData={activeKhqrData}
          onPaymentSuccess={handleKhqrSuccess}
          onClose={() => setShowKhqrModal(false)}
          onViewInvoice={() => {
            setShowKhqrModal(false);
            setShowInvoiceModal(true);
          }}
        />
      )}

      {/* Stripe Card Modal Overlay */}
      {showStripeModal && activeOrder && (
        <StripeCardPaymentModal
          order={activeOrder}
          stripeData={activeStripeData}
          onPaymentSuccess={handleStripeSuccess}
          onClose={() => setShowStripeModal(false)}
          onViewInvoice={() => {
            setShowStripeModal(false);
            setShowInvoiceModal(true);
          }}
        />
      )}

      {/* Printable Invoice Modal Overlay */}
      {showInvoiceModal && activeOrder && (
        <InvoiceModal
          orderId={activeOrder.id}
          onClose={() => setShowInvoiceModal(false)}
        />
      )}
    </div>
  );
};

export default CartPage;
