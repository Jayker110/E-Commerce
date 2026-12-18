import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ShoppingBag, Search, User, LogOut, Shield, ClipboardList, X } from 'lucide-react';

export const NavBar = ({ settings, onSearch, searchQuery }) => {
  const { user, logout, cartCount } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (onSearch) {
      onSearch(searchQuery);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Brand Logo & Name */}
          <Link to="/" className="flex items-center space-x-3 group">
            {settings?.hero_logo ? (
              <img
                src={settings.hero_logo}
                alt={settings.site_name || 'Logo'}
                className="w-10 h-10 object-cover rounded-xl border border-slate-700/50 group-hover:scale-105 transition"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-brand-500/20">
                N
              </div>
            )}
            <span className="font-bold text-lg sm:text-xl tracking-tight text-white group-hover:text-brand-400 transition truncate max-w-[200px] sm:max-w-xs">
              {settings?.site_name || 'NovaStore'}
            </span>
          </Link>

          {/* Center Nav Links */}
          <nav className="hidden md:flex items-center space-x-8 text-sm font-medium text-slate-300">
            <Link to="/" className="hover:text-brand-400 transition">Home</Link>
            <Link to="/#products" className="hover:text-brand-400 transition">Shop</Link>
            <Link to="/#products" className="hover:text-brand-400 transition">New Arrivals</Link>
            <Link to="/#news" className="hover:text-brand-400 transition">Latest News</Link>
            <Link to="/#footer" className="hover:text-brand-400 transition">About</Link>
          </nav>

          {/* Right Action Icons */}
          <div className="flex items-center space-x-3 sm:space-x-4">
            {/* Search Toggle */}
            <div className="relative">
              {searchOpen ? (
                <form onSubmit={handleSearchSubmit} className="flex items-center animate-in fade-in zoom-in-95 duration-200">
                  <input
                    type="text"
                    placeholder="Search gear..."
                    value={searchQuery || ''}
                    onChange={(e) => onSearch && onSearch(e.target.value)}
                    autoFocus
                    className="w-40 sm:w-60 bg-slate-900 text-sm text-white px-3 py-1.5 rounded-lg border border-brand-500/50 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  <button
                    type="button"
                    onClick={() => { setSearchOpen(false); onSearch && onSearch(''); }}
                    className="p-1.5 ml-1 text-slate-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <button
                  onClick={() => setSearchOpen(true)}
                  className="p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-800 transition"
                  title="Search"
                >
                  <Search className="w-5 h-5" />
                </button>
              )}
            </div>

            {/* Cart Icon with Badge */}
            <Link
              to="/cart"
              className="relative p-2.5 rounded-xl text-slate-300 hover:text-white hover:bg-slate-900 border border-transparent hover:border-slate-800 transition"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* User Profile / Auth */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdown(!userDropdown)}
                  className="flex items-center space-x-2 p-1.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-brand-500/50 transition"
                >
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-indigo-600 flex items-center justify-center text-xs font-bold text-white uppercase">
                    {user.name.charAt(0)}
                  </div>
                  <span className="text-xs font-medium text-slate-200 hidden lg:inline max-w-[100px] truncate">
                    {user.name}
                  </span>
                </button>

                {userDropdown && (
                  <div className="absolute right-0 mt-2 w-52 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                    <div className="px-4 py-2 border-b border-slate-800">
                      <p className="text-xs text-slate-400">Signed in as</p>
                      <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-brand-500/20 text-brand-400">
                        {user.role}
                      </span>
                    </div>

                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setUserDropdown(false)}
                        className="flex items-center px-4 py-2 text-sm text-slate-300 hover:bg-slate-800/60 hover:text-white"
                      >
                        <Shield className="w-4 h-4 mr-2 text-brand-400" />
                        Admin Dashboard
                      </Link>
                    )}

                    {(user.role === 'admin' || user.role === 'staff') && (
                      <Link
                        to="/staff/orders"
                        onClick={() => setUserDropdown(false)}
                        className="flex items-center px-4 py-2 text-sm text-slate-300 hover:bg-slate-800/60 hover:text-white"
                      >
                        <ClipboardList className="w-4 h-4 mr-2 text-emerald-400" />
                        Staff Portal
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        setUserDropdown(false);
                        logout();
                      }}
                      className="w-full flex items-center px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white font-medium text-sm transition shadow-lg shadow-brand-500/20"
              >
                <User className="w-4 h-4" />
                <span>Login</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default NavBar;
