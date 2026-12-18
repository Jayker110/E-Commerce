import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Settings,
  FileText,
  Users,
  LifeBuoy,
  Tag,
  Globe,
  Truck,
  Shield,
  Sliders,
  Activity,
  Server,
  LogOut,
  ExternalLink,
  ChevronDown,
  Sparkles,
  Database,
  Menu,
  X,
} from 'lucide-react';

export const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navGroups = [
    {
      group: 'Core Operations',
      items: [
        { label: 'Overview', path: '/admin', icon: LayoutDashboard, end: true },
        { label: 'Product Catalogue', path: '/admin/products', icon: Package },
        { label: 'Order Fulfillment', path: '/admin/orders', icon: ShoppingBag },
      ],
    },
    {
      group: 'Customer Management',
      items: [
        { label: 'User Directory', path: '/admin/customers', icon: Users },
        { label: 'Support & Returns', path: '/admin/support', icon: LifeBuoy },
      ],
    },
    {
      group: 'Marketing & Promotions',
      items: [
        { label: 'Discounts & Coupons', path: '/admin/discounts', icon: Tag },
        { label: 'SEO & Meta Data', path: '/admin/seo', icon: Globe },
      ],
    },
    {
      group: 'Inventory & Logistics',
      items: [
        { label: 'Suppliers & Restock POs', path: '/admin/suppliers', icon: Truck },
      ],
    },
    {
      group: 'Staff & Security',
      items: [
        { label: 'Staff Directory', path: '/admin/staff', icon: Shield },
        { label: 'RBAC Matrix', path: '/admin/roles', icon: Sliders },
        { label: 'Audit Trail', path: '/admin/audit-logs', icon: Activity },
      ],
    },
    {
      group: 'System & Storefront',
      items: [
        { label: 'Site Settings', path: '/admin/settings', icon: Settings },
        { label: 'Post Management', path: '/admin/posts', icon: FileText },
        { label: 'Server & SQL Health', path: '/admin/system-health', icon: Server },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row text-slate-100">
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-xl bg-brand-500 flex items-center justify-center text-white font-bold text-sm">
            N
          </div>
          <span className="font-bold text-white text-sm">NovaAdmin</span>
        </div>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Admin Sidebar Navigation */}
      <aside
        className={`${
          mobileMenuOpen ? 'block' : 'hidden'
        } md:flex w-full md:w-64 bg-slate-900 border-r border-slate-800 flex-col justify-between shrink-0 h-auto md:h-screen md:sticky md:top-0 overflow-y-auto`}
      >
        <div>
          {/* Brand header */}
          <div className="p-5 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 flex items-center justify-center text-white font-bold shadow-lg shadow-brand-500/20">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-bold text-sm tracking-tight text-white leading-none">NovaStore</h1>
                <span className="text-[10px] text-brand-400 font-semibold uppercase tracking-wider">Enterprise Admin</span>
              </div>
            </div>
            <Link
              to="/"
              target="_blank"
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              title="Open Public Storefront"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>

          {/* Navigation Groups */}
          <nav className="p-3 space-y-4">
            {navGroups.map((grp) => (
              <div key={grp.group} className="space-y-1">
                <span className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                  {grp.group}
                </span>

                {grp.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.end}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-medium transition ${
                          isActive
                            ? 'bg-brand-500/15 text-brand-400 border border-brand-500/30 shadow-sm'
                            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                        }`
                      }
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* User profile footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-900/60">
          <div className="flex items-center justify-between p-2 rounded-xl bg-slate-950/60 border border-slate-800 mb-2">
            <div className="flex items-center space-x-2.5 overflow-hidden">
              <div className="w-7 h-7 rounded-lg bg-brand-500/20 text-brand-400 font-bold flex items-center justify-center shrink-0 text-xs">
                {user?.name?.charAt(0) || 'A'}
              </div>
              <div className="truncate">
                <p className="text-xs font-semibold text-white truncate">{user?.name}</p>
                <p className="text-[10px] text-brand-400 uppercase tracking-wider font-semibold">{user?.role}</p>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 px-3 py-2 rounded-xl text-xs font-semibold text-red-400 hover:bg-red-500/10 transition"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-slate-900/60 backdrop-blur-md border-b border-slate-800 px-6 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-xs text-slate-400">
            <span>Admin</span>
            <span>/</span>
            <span className="text-white font-medium capitalize">
              {window.location.pathname.replace('/admin', '').replace('/', '') || 'Overview'}
            </span>
          </div>

          <div className="flex items-center space-x-3">
            <Link
              to="/admin/system-health"
              className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <Database className="w-3 h-3 ml-0.5" />
              <span>SQL Server Online</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8 overflow-y-auto bg-slate-950">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
