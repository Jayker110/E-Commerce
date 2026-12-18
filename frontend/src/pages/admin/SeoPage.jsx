import React, { useState, useEffect } from 'react';
import { api } from '../../api/client';
import {
  Globe,
  Share2,
  ArrowRightLeft,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  ExternalLink,
  Search,
} from 'lucide-react';

export const SeoPage = () => {
  const [activeTab, setActiveTab] = useState('meta'); // 'meta' or 'redirects'
  const [seoList, setSeoList] = useState([]);
  const [redirects, setRedirects] = useState([]);
  const [loading, setLoading] = useState(true);

  // SEO Form / Modal
  const [seoModalOpen, setSeoModalOpen] = useState(false);
  const [editingSeo, setEditingSeo] = useState(null);
  const [seoForm, setSeoForm] = useState({
    route_or_slug: '',
    meta_title: '',
    meta_description: '',
    meta_keywords: '',
    og_image: '',
    canonical_url: '',
  });

  // Redirect Form / Modal
  const [redirectModalOpen, setRedirectModalOpen] = useState(false);
  const [editingRedirect, setEditingRedirect] = useState(null);
  const [redirectForm, setRedirectForm] = useState({
    source_path: '',
    target_path: '',
    status_code: 301,
    is_active: true,
  });

  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [metaRes, redRes] = await Promise.all([
        api.getSeoMetadata(),
        api.getRedirects(),
      ]);
      setSeoList(metaRes || []);
      setRedirects(redRes || []);
    } catch (err) {
      console.error('Failed to load SEO data:', err);
      setToast({ type: 'error', message: 'Failed to load SEO configuration.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenCreateSeo = () => {
    setEditingSeo(null);
    setSeoForm({
      route_or_slug: '',
      meta_title: '',
      meta_description: '',
      meta_keywords: '',
      og_image: '',
      canonical_url: '',
    });
    setSeoModalOpen(true);
  };

  const handleOpenEditSeo = (seo) => {
    setEditingSeo(seo);
    setSeoForm({
      route_or_slug: seo.route_or_slug,
      meta_title: seo.meta_title,
      meta_description: seo.meta_description || '',
      meta_keywords: seo.meta_keywords || '',
      og_image: seo.og_image || '',
      canonical_url: seo.canonical_url || '',
    });
    setSeoModalOpen(true);
  };

  const handleSaveSeo = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.saveSeoMetadata(seoForm);
      setToast({ type: 'success', message: 'SEO metadata updated successfully.' });
      setSeoModalOpen(false);
      fetchData();
    } catch (err) {
      console.error('Save SEO error:', err);
      setToast({ type: 'error', message: 'Failed to save SEO metadata.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteSeo = async (id) => {
    try {
      await api.deleteSeoMetadata(id);
      setToast({ type: 'success', message: 'SEO tag entry removed.' });
      fetchData();
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to delete SEO entry.' });
    }
  };

  const handleOpenCreateRedirect = () => {
    setEditingRedirect(null);
    setRedirectForm({
      source_path: '',
      target_path: '',
      status_code: 301,
      is_active: true,
    });
    setRedirectModalOpen(true);
  };

  const handleSaveRedirect = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editingRedirect) {
        await api.updateRedirect(editingRedirect.id, redirectForm);
        setToast({ type: 'success', message: 'Redirect rule updated.' });
      } else {
        await api.createRedirect(redirectForm);
        setToast({ type: 'success', message: 'New 301/302 redirect created.' });
      }
      setRedirectModalOpen(false);
      fetchData();
    } catch (err) {
      console.error('Save redirect error:', err);
      setToast({ type: 'error', message: 'Failed to save redirect.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteRedirect = async (id) => {
    try {
      await api.deleteRedirect(id);
      setToast({ type: 'success', message: 'Redirect rule deleted.' });
      fetchData();
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to delete redirect.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">SEO & URL Redirects</h1>
          <p className="text-slate-400 text-sm mt-1">
            Optimize search engine SERP appearance, configure OpenGraph social cards, and handle 301/302 redirects.
          </p>
        </div>

        <div className="flex space-x-2">
          {activeTab === 'meta' ? (
            <button
              onClick={handleOpenCreateSeo}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm shadow-lg shadow-brand-500/20 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add SEO Tags</span>
            </button>
          ) : (
            <button
              onClick={handleOpenCreateRedirect}
              className="inline-flex items-center space-x-2 px-4 py-2.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm shadow-lg shadow-brand-500/20 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Create Redirect</span>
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

      {/* Mode Tabs */}
      <div className="flex items-center space-x-2 p-1 bg-slate-900 border border-slate-800 rounded-2xl max-w-fit">
        <button
          onClick={() => setActiveTab('meta')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'meta'
              ? 'bg-brand-500 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>Meta Tags & OpenGraph ({seoList.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('redirects')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-semibold transition ${
            activeTab === 'redirects'
              ? 'bg-brand-500 text-white shadow-sm'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <ArrowRightLeft className="w-3.5 h-3.5" />
          <span>URL Redirects 301/302 ({redirects.length})</span>
        </button>
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="flex items-center justify-center p-12 text-slate-400">
          <Loader2 className="w-6 h-6 animate-spin text-brand-500 mr-2" />
          <span>Loading SEO definitions...</span>
        </div>
      ) : activeTab === 'meta' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {seoList.map((seo) => (
            <div
              key={seo.id}
              className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-brand-400 px-2.5 py-1 rounded-lg bg-brand-500/10 border border-brand-500/20">
                  /{seo.route_or_slug}
                </span>
                <div className="space-x-1">
                  <button
                    onClick={() => handleOpenEditSeo(seo)}
                    className="p-1.5 text-slate-400 hover:text-brand-400 rounded-lg hover:bg-slate-800 transition"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteSeo(seo.id)}
                    className="p-1.5 text-slate-400 hover:text-red-400 rounded-lg hover:bg-red-500/10 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* SERP Search Preview */}
              <div className="bg-slate-950 p-3.5 rounded-xl border border-slate-800/80">
                <span className="text-[10px] text-slate-500 block mb-1">Google SERP Preview</span>
                <p className="text-xs text-blue-400 hover:underline font-medium truncate">{seo.meta_title}</p>
                <p className="text-[11px] text-emerald-400 truncate">{seo.canonical_url || `https://novastore.io/${seo.route_or_slug}`}</p>
                <p className="text-[11px] text-slate-400 line-clamp-2 mt-1 leading-snug">
                  {seo.meta_description || 'No description specified.'}
                </p>
              </div>

              {seo.og_image && (
                <div className="flex items-center space-x-2 text-xs text-slate-400">
                  <Share2 className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span className="truncate">OpenGraph image configured</span>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        /* Redirects Table */
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-950/40 border-b border-slate-800">
                <tr>
                  <th className="py-3.5 px-6 font-semibold">Source Path</th>
                  <th className="py-3.5 px-4 font-semibold">Target Route</th>
                  <th className="py-3.5 px-4 font-semibold">HTTP Status</th>
                  <th className="py-3.5 px-4 font-semibold">Total Hits</th>
                  <th className="py-3.5 px-6 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {redirects.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-800/30 transition">
                    <td className="py-4 px-6 font-mono text-xs font-semibold text-white">
                      {r.source_path}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-brand-300">
                      {r.target_path}
                    </td>
                    <td className="py-4 px-4">
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-800 text-indigo-300">
                        {r.status_code} Redirect
                      </span>
                    </td>
                    <td className="py-4 px-4 text-xs text-slate-400">
                      {r.hits_count || 0} hits
                    </td>
                    <td className="py-4 px-6 text-right">
                      <button
                        onClick={() => handleDeleteRedirect(r.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SEO Modal */}
      {seoModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-lg w-full rounded-3xl p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setSeoModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-6">
              {editingSeo ? 'Edit SEO Metadata' : 'Add Route SEO Tags'}
            </h2>

            <form onSubmit={handleSaveSeo} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                  Route Identifier / Slug
                </label>
                <input
                  type="text"
                  required
                  value={seoForm.route_or_slug}
                  onChange={(e) => setSeoForm({ ...seoForm, route_or_slug: e.target.value })}
                  placeholder="e.g. home, shop, or products/aerosound-pro"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                  Meta Title
                </label>
                <input
                  type="text"
                  required
                  value={seoForm.meta_title}
                  onChange={(e) => setSeoForm({ ...seoForm, meta_title: e.target.value })}
                  placeholder="e.g. NovaStore | Flagship Acoustics & Hardware"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                  Meta Description
                </label>
                <textarea
                  rows={3}
                  value={seoForm.meta_description}
                  onChange={(e) => setSeoForm({ ...seoForm, meta_description: e.target.value })}
                  placeholder="Compelling 150-160 character snippet for search results..."
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                  Social Card / OpenGraph Image URL
                </label>
                <input
                  type="url"
                  value={seoForm.og_image}
                  onChange={(e) => setSeoForm({ ...seoForm, og_image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setSeoModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-brand-500 text-white text-xs rounded-xl font-semibold hover:bg-brand-600 flex items-center space-x-1"
                >
                  {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />}
                  <span>Save SEO Metadata</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Redirect Modal */}
      {redirectModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 max-w-md w-full rounded-3xl p-6 sm:p-8 shadow-2xl relative">
            <button
              onClick={() => setRedirectModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-xl font-bold text-white mb-4">Create URL Redirect</h2>

            <form onSubmit={handleSaveRedirect} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                  Source Path (From)
                </label>
                <input
                  type="text"
                  required
                  value={redirectForm.source_path}
                  onChange={(e) => setRedirectForm({ ...redirectForm, source_path: e.target.value })}
                  placeholder="/old-audio-page"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                  Target Destination (To)
                </label>
                <input
                  type="text"
                  required
                  value={redirectForm.target_path}
                  onChange={(e) => setRedirectForm({ ...redirectForm, target_path: e.target.value })}
                  placeholder="/shop"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1">
                  Redirect Status
                </label>
                <select
                  value={redirectForm.status_code}
                  onChange={(e) => setRedirectForm({ ...redirectForm, status_code: parseInt(e.target.value, 10) })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-white text-xs focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value={301}>301 (Permanent Redirect)</option>
                  <option value={302}>302 (Temporary Redirect)</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-800 flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setRedirectModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 text-xs rounded-xl font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-brand-500 text-white text-xs rounded-xl font-semibold hover:bg-brand-600"
                >
                  Save Redirect
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SeoPage;
