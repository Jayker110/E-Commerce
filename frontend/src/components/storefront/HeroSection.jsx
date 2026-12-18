import React from 'react';
import { ArrowRight, Sparkles, ShieldCheck, Zap } from 'lucide-react';

export const HeroSection = ({ settings, loading }) => {
  if (loading) {
    return (
      <div className="w-full h-[520px] bg-slate-900 animate-pulse flex items-center justify-center">
        <div className="h-10 w-96 bg-slate-800 rounded-xl"></div>
      </div>
    );
  }

  const bannerImage =
    settings?.hero_banner_image ||
    'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1600&auto=format&fit=crop&q=80';

  const headline =
    settings?.hero_headline || 'Next-Gen Gear for Modern Creators & Pioneers';

  return (
    <section className="relative overflow-hidden rounded-3xl mx-4 sm:mx-6 lg:mx-8 mt-4 border border-slate-800 shadow-2xl">
      {/* Background Banner Image */}
      <div className="absolute inset-0 z-0">
        <img
          src={bannerImage}
          alt="Hero Banner"
          className="w-full h-full object-cover object-center scale-105 filter brightness-75 contrast-110 transform transition duration-700"
        />
        {/* Dark High-Contrast Gradient Overlays */}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-slate-950/40" />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-3xl px-6 sm:px-12 py-20 sm:py-28 lg:py-32 flex flex-col items-start">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-brand-500/20 border border-brand-500/30 text-brand-300 text-xs font-semibold uppercase tracking-wider mb-6 backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-brand-400" />
          <span>Exclusive Collection 2026</span>
        </div>

        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15] mb-6 drop-shadow-md">
          {headline}
        </h1>

        <p className="text-slate-300 text-base sm:text-lg mb-8 leading-relaxed max-w-xl font-normal drop-shadow">
          Engineered with aerospace-grade precision and acoustic perfection. Upgrade your workflow with uncompromising design.
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <a
            href="#products"
            className="inline-flex items-center space-x-2 px-7 py-3.5 rounded-2xl bg-brand-500 hover:bg-brand-600 text-white font-semibold text-sm shadow-xl shadow-brand-500/30 hover:shadow-brand-500/50 hover:scale-[1.02] transition active:scale-[0.98]"
          >
            <span>Shop Now</span>
            <ArrowRight className="w-4 h-4" />
          </a>
          <a
            href="#news"
            className="inline-flex items-center space-x-2 px-6 py-3.5 rounded-2xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 border border-slate-700/80 backdrop-blur-md font-medium text-sm transition"
          >
            <span>Read Stories</span>
          </a>
        </div>

        {/* Feature Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 mt-12 pt-8 border-t border-slate-800/80 w-full max-w-lg">
          <div className="flex items-center space-x-2 text-xs text-slate-300 font-medium">
            <Zap className="w-4 h-4 text-brand-400 shrink-0" />
            <span>Express Delivery</span>
          </div>
          <div className="flex items-center space-x-2 text-xs text-slate-300 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>2-Year Warranty</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
