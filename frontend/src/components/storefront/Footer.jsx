import React, { useState } from 'react';
import { Send, CheckCircle2, Shield, Heart } from 'lucide-react';

export const Footer = ({ settings }) => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setSubscribed(true);
      setTimeout(() => {
        setEmail('');
        setSubscribed(false);
      }, 4000);
    }
  };

  return (
    <footer id="footer" className="bg-slate-950 border-t border-slate-900 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand Col */}
          <div className="md:col-span-1">
            <div className="flex items-center space-x-3 mb-4">
              {settings?.hero_logo ? (
                <img
                  src={settings.hero_logo}
                  alt={settings.site_name || 'Logo'}
                  className="w-8 h-8 rounded-lg object-cover"
                />
              ) : (
                <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white font-bold text-sm">
                  N
                </div>
              )}
              <span className="font-bold text-white text-base">
                {settings?.site_name || 'NovaStore'}
              </span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed mb-6">
              Precision audio, minimalist ergonomic hardware, and next-generation workspace electronics for creators.
            </p>
            <div className="flex space-x-3 text-slate-400">
              <span className="hover:text-white cursor-pointer transition">Twitter / X</span>
              <span>•</span>
              <span className="hover:text-white cursor-pointer transition">GitHub</span>
              <span>•</span>
              <span className="hover:text-white cursor-pointer transition">Discord</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Products & Gear</h4>
            <ul className="space-y-2.5 text-xs">
              <li><a href="#products" className="hover:text-white transition">Headphones & IEMs</a></li>
              <li><a href="#products" className="hover:text-white transition">Mechanical Keyboards</a></li>
              <li><a href="#products" className="hover:text-white transition">High-Precision Mice</a></li>
              <li><a href="#products" className="hover:text-white transition">4K Studio Webcams</a></li>
              <li><a href="#products" className="hover:text-white transition">Charging Docks</a></li>
            </ul>
          </div>

          {/* Legal & Policies */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Support & Trust</h4>
            <ul className="space-y-2.5 text-xs">
              <li><a href="#footer" className="hover:text-white transition">Shipping Policy (Worldwide)</a></li>
              <li><a href="#footer" className="hover:text-white transition">2-Year Limited Warranty</a></li>
              <li><a href="#footer" className="hover:text-white transition">Privacy Notice</a></li>
              <li><a href="#footer" className="hover:text-white transition">Terms of Service</a></li>
              <li><a href="#footer" className="hover:text-white transition">Contact Engineering Support</a></li>
            </ul>
          </div>

          {/* Newsletter Signup */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4">Stay Ahead of Drops</h4>
            <p className="text-xs text-slate-500 mb-4">
              Get notified for limited hardware releases and firmware updates. No spam, ever.
            </p>

            {subscribed ? (
              <div className="flex items-center space-x-2 text-emerald-400 text-xs bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Thank you! You are on the VIP drop list.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-2">
                <div className="flex rounded-xl overflow-hidden border border-slate-800 focus-within:border-brand-500 bg-slate-900">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="bg-transparent text-xs text-white px-3.5 py-2.5 w-full focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="bg-brand-500 hover:bg-brand-600 text-white px-4 flex items-center justify-center transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-600">
          <p>© {new Date().getFullYear()} {settings?.site_name || 'NovaStore'}. All rights reserved.</p>
          <p className="mt-2 sm:mt-0 flex items-center">
            Powered by <span className="text-slate-400 mx-1 font-medium">Laravel 11</span> + <span className="text-slate-400 mx-1 font-medium">React 18</span> + <span className="text-slate-400 ml-1 font-medium">SQL Server</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
