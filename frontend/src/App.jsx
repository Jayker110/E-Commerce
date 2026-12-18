import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';

// Layouts
import StorefrontLayout from './layouts/StorefrontLayout';
import AdminLayout from './layouts/AdminLayout';
import StaffLayout from './layouts/StaffLayout';

// Storefront Pages
import HomePage from './pages/storefront/HomePage';
import CartPage from './pages/storefront/CartPage';

// Auth Pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Admin Core Pages
import OverviewPage from './pages/admin/OverviewPage';
import ProductsPage from './pages/admin/ProductsPage';
import SettingsPage from './pages/admin/SettingsPage';
import PostsPage from './pages/admin/PostsPage';

// Admin Expanded Pages
import CustomersPage from './pages/admin/CustomersPage';
import SupportReturnsPage from './pages/admin/SupportReturnsPage';
import DiscountsPage from './pages/admin/DiscountsPage';
import SeoPage from './pages/admin/SeoPage';
import SuppliersPage from './pages/admin/SuppliersPage';
import StaffDirectoryPage from './pages/admin/StaffDirectoryPage';
import RbacMatrixPage from './pages/admin/RbacMatrixPage';
import AuditLogsPage from './pages/admin/AuditLogsPage';
import SystemHealthPage from './pages/admin/SystemHealthPage';

// Staff Pages
import InventoryPage from './pages/staff/InventoryPage';
import OrdersPage from './pages/staff/OrdersPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Auth Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* 1. Public Storefront Route Group */}
          <Route path="/" element={<StorefrontLayout />}>
            <Route index element={<HomePage />} />
            <Route path="cart" element={<CartPage />} />
          </Route>

          {/* 2. Admin Enterprise Dashboard (Role: admin) */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            {/* Core */}
            <Route index element={<OverviewPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="orders" element={<OrdersPage />} />
            
            {/* Customer Management */}
            <Route path="customers" element={<CustomersPage />} />
            <Route path="support" element={<SupportReturnsPage />} />

            {/* Marketing */}
            <Route path="discounts" element={<DiscountsPage />} />
            <Route path="seo" element={<SeoPage />} />

            {/* Inventory & Logistics */}
            <Route path="suppliers" element={<SuppliersPage />} />

            {/* Staff & Security */}
            <Route path="staff" element={<StaffDirectoryPage />} />
            <Route path="roles" element={<RbacMatrixPage />} />
            <Route path="audit-logs" element={<AuditLogsPage />} />

            {/* System & Settings */}
            <Route path="settings" element={<SettingsPage />} />
            <Route path="posts" element={<PostsPage />} />
            <Route path="system-health" element={<SystemHealthPage />} />
          </Route>

          {/* 3. Staff Portal Route Group (Role: staff, admin) */}
          <Route
            path="/staff"
            element={
              <ProtectedRoute roles={['staff', 'admin']}>
                <StaffLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/staff/orders" replace />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="inventory" element={<InventoryPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
