import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Save,
  Image as ImageIcon,
  CreditCard,
  QrCode,
  ShieldCheck,
  Key,
  Eye,
  EyeOff,
  Copy,
  Check,
  Radio,
  Sliders,
} from 'lucide-react';

export const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState('general'); // 'general' | 'payments'

  const [settings, setSettings] = useState({
    site_name: '',
    hero_headline: '',
    hero_logo: '',
    hero_banner_image: '',
    stripe_publishable_key: '',
    stripe_secret_key: '',
    stripe_webhook_secret: '',
    bakong_developer_token: '',
    bakong_merchant_id: '',
    bakong_account: '',
    payment_test_mode: '1',
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState(null);
  const [toast, setToast] = useState(null);
  const [showStripeSecret, setShowStripeSecret] = useState(false);
  const [showBakongToken, setShowBakongToken] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(null);

  useEffect(() => {
    api.getSettings()
      .then((data) => {
        setSettings({
          site_name: data.site_name || '',
          hero_headline: data.hero_headline || '',
          hero_logo: data.hero_logo || '',
          hero_banner_image: data.hero_banner_image || '',
          stripe_publishable_key: data.stripe_publishable_key || '',
          stripe_secret_key: data.stripe_secret_key || '',
          stripe_webhook_secret: data.stripe_webhook_secret || '',
          bakong_developer_token: data.bakong_developer_token || '',
          bakong_merchant_id: data.bakong_merchant_id || '',
          bakong_account: data.bakong_account || 'novastore@aclb',
          payment_test_mode: data.payment_test_mode !== undefined ? String(data.payment_test_mode) : '1',
        });
      })
      .catch((err) => {
        console.error('Failed to load settings:', err);
        setToast({ type: 'error', message: 'Failed to load existing settings.' });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleTextChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedUrl(key);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const handleImageDrop = async (key, file) => {
    if (!file) return;

    if (!file.type.match(/^image\/(jpeg|png|jpg|webp|svg\+xml)$/)) {
      setToast({ type: 'error', message: 'Only JPG, PNG, WEBP, or SVG images are supported.' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setToast({ type: 'error', message: 'Image exceeds 5MB size limit.' });
      return;
    }

    setUploadingKey(key);
    setToast(null);

    const formData = new FormData();
    formData.append('key', key);
    formData.append('file', file);

    try {
      const res = await api.uploadSettingImage(formData);
      setSettings((prev) => ({ ...prev, [key]: res.url }));
      setToast({
        type: 'success',
        message: `${key === 'hero_logo' ? 'Logo' : 'Hero Banner'} uploaded and updated successfully!`,
      });
    } catch (err) {
      console.error('Image upload failed:', err);
      const msg = err.response?.data?.message || 'Failed to upload image.';
      setToast({ type: 'error', message: msg });
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSaveAllSettings = async (e) => {
    e.preventDefault();
    setSaving(true);
    setToast(null);

    try {
      await api.updateSettings(settings);
      setToast({ type: 'success', message: 'All system settings and payment gateways saved successfully!' });
    } catch (err) {
      console.error('Failed to save settings:', err);
      const msg = err.response?.data?.message || 'Failed to save settings.';
      setToast({ type: 'error', message: msg });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-400">
        <Loader2 className="w-8 h-8 animate-spin text-brand-500 mr-2" />
        <span>Loading store settings...</span>
      </div>
    );
  }

  const stripeWebhookUrl = `${window.location.origin.replace(':5173', ':8000')}/api/webhooks/stripe`;
  const bakongWebhookUrl = `${window.location.origin.replace(':5173', ':8000')}/api/webhooks/bakong`;

  return (
    <div className="max-w-5xl space-y-8 animate-in fade-in duration-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">System Settings & Gateways</h1>
          <p className="text-slate-400 text-sm mt-1">
            Configure live payment processors (Stripe & Bakong KHQR), brand identity, and hero assets.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-slate-900 border border-slate-800 p-1 rounded-2xl shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('general')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'general'
                ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            <span>Storefront & Branding</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('payments')}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'payments'
                ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span>Payment Gateways</span>
          </button>
        </div>
      </div>

      {/* Toast Notification */}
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

      <form onSubmit={handleSaveAllSettings} className="space-y-8">
        {activeTab === 'general' ? (
          /* TAB 1: General & Branding */
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Card 1 — Global Identity */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2.5 mb-6 pb-4 border-b border-slate-800">
                  <div className="p-2 rounded-xl bg-brand-500/10 text-brand-400">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">Global Identity</h2>
                    <p className="text-xs text-slate-400">Store title and navigation bar icon</p>
                  </div>
                </div>

                <div className="space-y-2 mb-6">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Site Title
                  </label>
                  <input
                    type="text"
                    value={settings.site_name}
                    onChange={(e) => handleTextChange('site_name', e.target.value)}
                    placeholder="NovaStore Electronics"
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Brand Logo
                  </label>
                  <Dropzone
                    currentImage={settings.hero_logo}
                    isUploading={uploadingKey === 'hero_logo'}
                    onFileSelected={(file) => handleImageDrop('hero_logo', file)}
                    aspectClass="h-40"
                    label="Drop new logo here or click to browse"
                    helper="Supports JPG, PNG, WEBP, SVG up to 5MB"
                  />
                </div>
              </div>
            </div>

            {/* Card 2 — Hero Banner */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2.5 mb-6 pb-4 border-b border-slate-800">
                  <div className="p-2 rounded-xl bg-indigo-500/10 text-indigo-400">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-white">Storefront Hero</h2>
                    <p className="text-xs text-slate-400">High-contrast banner & primary headline</p>
                  </div>
                </div>

                <div className="space-y-2 mb-6">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Headline Text
                  </label>
                  <textarea
                    rows={2}
                    value={settings.hero_headline}
                    onChange={(e) => handleTextChange('hero_headline', e.target.value)}
                    placeholder="Next-Gen Gear for Modern Creators & Pioneers"
                    className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 transition resize-none"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Hero Banner Image
                  </label>
                  <Dropzone
                    currentImage={settings.hero_banner_image}
                    isUploading={uploadingKey === 'hero_banner_image'}
                    onFileSelected={(file) => handleImageDrop('hero_banner_image', file)}
                    aspectClass="h-40"
                    label="Drop hero banner here or click to browse"
                    helper="Landscape ratio recommended (1920x1080, max 5MB)"
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* TAB 2: Payment Gateways Configuration */
          <div className="space-y-8">
            {/* Global Gateway Mode */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center space-x-3">
                <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <Sliders className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">Gateway Environment Mode</h3>
                  <p className="text-xs text-slate-400">
                    Switch between Test Sandbox (demo cards/mock QR) and Live Production mode.
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => handleTextChange('payment_test_mode', '1')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                    settings.payment_test_mode === '1'
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Test Sandbox
                </button>
                <button
                  type="button"
                  onClick={() => handleTextChange('payment_test_mode', '0')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                    settings.payment_test_mode === '0'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Live Production
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Stripe Payment Gateway Card */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">Stripe Payments</h3>
                      <p className="text-xs text-slate-400">Credit / Debit Cards, Apple Pay, Google Pay</p>
                    </div>
                  </div>
                  <span className="text-[10px] px-2.5 py-1 rounded-full font-bold bg-brand-500/15 text-brand-400 border border-brand-500/30">
                    Active Driver
                  </span>
                </div>

                {/* Stripe Publishable Key */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Stripe Publishable Key (pk_test / pk_live)
                  </label>
                  <input
                    type="text"
                    value={settings.stripe_publishable_key}
                    onChange={(e) => handleTextChange('stripe_publishable_key', e.target.value)}
                    placeholder="pk_test_51O2X..."
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                {/* Stripe Secret Key */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Stripe Secret Key (sk_test / sk_live)
                  </label>
                  <div className="relative">
                    <input
                      type={showStripeSecret ? 'text' : 'password'}
                      value={settings.stripe_secret_key}
                      onChange={(e) => handleTextChange('stripe_secret_key', e.target.value)}
                      placeholder="sk_test_51O2X..."
                      className="w-full px-4 py-2.5 pr-10 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowStripeSecret(!showStripeSecret)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                    >
                      {showStripeSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Stripe Webhook Secret */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Stripe Webhook Signing Secret (whsec_...)
                  </label>
                  <input
                    type="text"
                    value={settings.stripe_webhook_secret}
                    onChange={(e) => handleTextChange('stripe_webhook_secret', e.target.value)}
                    placeholder="whsec_..."
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                {/* Webhook Endpoint Display */}
                <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl space-y-1 text-xs">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">
                    Stripe Webhook Endpoint URL
                  </span>
                  <div className="flex items-center justify-between text-slate-300 font-mono text-[11px] break-all">
                    <span>{stripeWebhookUrl}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(stripeWebhookUrl, 'stripe')}
                      className="p-1 text-slate-400 hover:text-white shrink-0 ml-2"
                    >
                      {copiedUrl === 'stripe' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Bakong KHQR Gateway Card */}
              <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 sm:p-7 shadow-sm space-y-5">
                <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 rounded-xl bg-red-500/10 text-[#E1251B] border border-red-500/20">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">NBC Bakong KHQR</h3>
                      <p className="text-xs text-slate-400">National QR, ABA Mobile, ACLEDA, Wing</p>
                    </div>
                  </div>
                  <span className="text-[10px] px-2.5 py-1 rounded-full font-bold bg-red-500/15 text-red-400 border border-red-500/30">
                    Active Driver
                  </span>
                </div>

                {/* Bakong Developer Token */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Bakong Open API Developer Token (JWT)
                  </label>
                  <div className="relative">
                    <input
                      type={showBakongToken ? 'text' : 'password'}
                      value={settings.bakong_developer_token}
                      onChange={(e) => handleTextChange('bakong_developer_token', e.target.value)}
                      placeholder="eyJhbGciOi..."
                      className="w-full px-4 py-2.5 pr-10 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                    <button
                      type="button"
                      onClick={() => setShowBakongToken(!showBakongToken)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                    >
                      {showBakongToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Bakong Merchant Account */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Bakong Account ID (e.g. account@aclb / account@abaa)
                  </label>
                  <input
                    type="text"
                    value={settings.bakong_account}
                    onChange={(e) => handleTextChange('bakong_account', e.target.value)}
                    placeholder="novastore@aclb"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                {/* Bakong Merchant ID */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                    Bakong Merchant ID
                  </label>
                  <input
                    type="text"
                    value={settings.bakong_merchant_id}
                    onChange={(e) => handleTextChange('bakong_merchant_id', e.target.value)}
                    placeholder="e.g. MC-98234"
                    className="w-full px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>

                {/* Webhook Endpoint Display */}
                <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-2xl space-y-1 text-xs">
                  <span className="text-[10px] text-slate-500 font-bold uppercase block">
                    Bakong Push Webhook Callback URL
                  </span>
                  <div className="flex items-center justify-between text-slate-300 font-mono text-[11px] break-all">
                    <span>{bakongWebhookUrl}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(bakongWebhookUrl, 'bakong')}
                      className="p-1 text-slate-400 hover:text-white shrink-0 ml-2"
                    >
                      {copiedUrl === 'bakong' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Save Button Bar */}
        <div className="flex items-center justify-end space-x-4 pt-4 border-t border-slate-800">
          <button
            type="submit"
            disabled={saving}
            className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm shadow-xl shadow-brand-500/20 hover:scale-[1.02] active:scale-[0.98] transition disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>Save All Settings</span>
          </button>
        </div>
      </form>
    </div>
  );
};

// Dropzone helper
const Dropzone = ({ currentImage, isUploading, onFileSelected, aspectClass, label, helper }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = React.useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelected(e.dataTransfer.files[0]);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
      className={`relative ${aspectClass} border-2 border-dashed rounded-2xl p-4 flex flex-col items-center justify-center text-center cursor-pointer transition overflow-hidden group ${
        isDragOver
          ? 'border-brand-500 bg-brand-500/10'
          : 'border-slate-800 hover:border-slate-700 bg-slate-950/60'
      }`}
    >
      <input
        type="file"
        ref={inputRef}
        onChange={(e) => e.target.files?.[0] && onFileSelected(e.target.files[0])}
        accept="image/jpeg,image/png,image/webp,image/svg+xml"
        className="hidden"
      />

      {currentImage && !isUploading && (
        <div className="absolute inset-0 z-0">
          <img
            src={currentImage}
            alt="Preview"
            className="w-full h-full object-cover filter brightness-50 group-hover:brightness-40 transition"
          />
        </div>
      )}

      {isUploading ? (
        <div className="relative z-10 flex flex-col items-center justify-center space-y-2 text-brand-400">
          <Loader2 className="w-7 h-7 animate-spin" />
          <span className="text-xs font-semibold">Uploading to public storage...</span>
        </div>
      ) : (
        <div className="relative z-10 flex flex-col items-center justify-center space-y-1 p-2 bg-slate-950/70 rounded-xl backdrop-blur-sm border border-slate-800/80">
          <UploadCloud className="w-5 h-5 text-brand-400 group-hover:scale-110 transition-transform" />
          <span className="text-xs font-semibold text-white">{label}</span>
          <span className="text-[10px] text-slate-400">{helper}</span>
        </div>
      )}
    </div>
  );
};

export default SettingsPage;
