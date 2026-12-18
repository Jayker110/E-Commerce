import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: false,
});

// Request interceptor to attach Bearer token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401 unauthorized
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('auth_user');
      
      if (window.location.pathname.startsWith('/admin') || window.location.pathname.startsWith('/staff')) {
        window.location.href = '/login?expired=true';
      }
    }
    return Promise.reject(error);
  }
);

// API Service functions
export const api = {
  // Public
  getSettings: () => apiClient.get('/settings').then((res) => res.data),
  getProducts: (params) => apiClient.get('/products', { params }).then((res) => res.data),
  getProduct: (slug) => apiClient.get(`/products/${slug}`).then((res) => res.data),
  getPosts: (params) => apiClient.get('/posts', { params }).then((res) => res.data),
  getPost: (slug) => apiClient.get(`/posts/${slug}`).then((res) => res.data),

  // Checkout, Gateways (Stripe, KHQR, COD), & Invoices
  validateDiscount: (data) => apiClient.post('/discounts/validate', data).then((res) => res.data),
  checkout: (data) => apiClient.post('/orders/checkout', data).then((res) => res.data),
  verifyPayment: (id, data = {}) => apiClient.post(`/orders/${id}/verify-payment`, data).then((res) => res.data),
  verifyKhqrPayment: (id) => apiClient.post(`/orders/${id}/verify-khqr`).then((res) => res.data),
  createPaymentIntent: (id) => apiClient.post(`/orders/${id}/create-payment-intent`).then((res) => res.data),
  getPaymentStatus: (id) => apiClient.get(`/orders/${id}/payment-status`).then((res) => res.data),
  getInvoice: (id) => apiClient.get(`/orders/${id}/invoice`).then((res) => res.data),

  // Auth
  login: (credentials) => apiClient.post('/login', credentials).then((res) => res.data),
  register: (data) => apiClient.post('/register', data).then((res) => res.data),
  logout: () => apiClient.post('/logout').then((res) => res.data),
  getUser: () => apiClient.get('/user').then((res) => res.data),

  // Admin Core
  getAnalytics: () => apiClient.get('/admin/analytics').then((res) => res.data),
  updateSettings: (settings) => apiClient.put('/admin/settings', { settings }).then((res) => res.data),
  uploadSettingImage: (formData) =>
    apiClient.post('/admin/settings/upload-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data),
  getAdminProducts: (params) => apiClient.get('/admin/products', { params }).then((res) => res.data),
  createProduct: (data) => {
    const isFormData = data instanceof FormData;
    return apiClient.post('/admin/products', data, {
      headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
    }).then((res) => res.data);
  },
  updateProduct: (id, data) => {
    const isFormData = data instanceof FormData;
    if (isFormData) {
      return apiClient.post(`/admin/products/${id}?_method=PUT`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }).then((res) => res.data);
    }
    return apiClient.put(`/admin/products/${id}`, data).then((res) => res.data);
  },
  deleteProduct: (id) => apiClient.delete(`/admin/products/${id}`).then((res) => res.data),
  getAdminPosts: (params) => apiClient.get('/admin/posts', { params }).then((res) => res.data),
  createPost: (data) => apiClient.post('/admin/posts', data).then((res) => res.data),
  updatePost: (id, data) => apiClient.put(`/admin/posts/${id}`, data).then((res) => res.data),
  deletePost: (id) => apiClient.delete(`/admin/posts/${id}`).then((res) => res.data),

  // Customer Management
  getCustomers: (params) => apiClient.get('/admin/customers', { params }).then((res) => res.data),
  getCustomer: (id) => apiClient.get(`/admin/customers/${id}`).then((res) => res.data),
  updateCustomerStatus: (id, data) => apiClient.patch(`/admin/customers/${id}/status`, data).then((res) => res.data),
  resetCustomerPassword: (id, data) => apiClient.post(`/admin/customers/${id}/reset-password`, data).then((res) => res.data),

  // Support & Returns
  getSupportTickets: (params) => apiClient.get('/admin/support', { params }).then((res) => res.data),
  getSupportTicket: (id) => apiClient.get(`/admin/support/${id}`).then((res) => res.data),
  updateSupportTicket: (id, data) => apiClient.put(`/admin/support/${id}`, data).then((res) => res.data),
  processRefund: (id, data) => apiClient.post(`/admin/support/${id}/refund`, data).then((res) => res.data),

  // Marketing: Discounts
  getDiscounts: (params) => apiClient.get('/admin/discounts', { params }).then((res) => res.data),
  createDiscount: (data) => apiClient.post('/admin/discounts', data).then((res) => res.data),
  updateDiscount: (id, data) => apiClient.put(`/admin/discounts/${id}`, data).then((res) => res.data),
  deleteDiscount: (id) => apiClient.delete(`/admin/discounts/${id}`).then((res) => res.data),

  // Marketing: SEO & Redirects
  getSeoMetadata: () => apiClient.get('/admin/seo').then((res) => res.data),
  saveSeoMetadata: (data) => apiClient.post('/admin/seo', data).then((res) => res.data),
  deleteSeoMetadata: (id) => apiClient.delete(`/admin/seo/${id}`).then((res) => res.data),
  getRedirects: () => apiClient.get('/admin/redirects').then((res) => res.data),
  createRedirect: (data) => apiClient.post('/admin/redirects', data).then((res) => res.data),
  updateRedirect: (id, data) => apiClient.put(`/admin/redirects/${id}`, data).then((res) => res.data),
  deleteRedirect: (id) => apiClient.delete(`/admin/redirects/${id}`).then((res) => res.data),

  // Inventory: Suppliers & POs
  getSuppliers: () => apiClient.get('/admin/suppliers').then((res) => res.data),
  createSupplier: (data) => apiClient.post('/admin/suppliers', data).then((res) => res.data),
  updateSupplier: (id, data) => apiClient.put(`/admin/suppliers/${id}`, data).then((res) => res.data),
  deleteSupplier: (id) => apiClient.delete(`/admin/suppliers/${id}`).then((res) => res.data),
  getPurchaseOrders: (params) => apiClient.get('/admin/purchase-orders', { params }).then((res) => res.data),
  createPurchaseOrder: (data) => apiClient.post('/admin/purchase-orders', data).then((res) => res.data),
  updatePurchaseOrderStatus: (id, status) => apiClient.patch(`/admin/purchase-orders/${id}/status`, { status }).then((res) => res.data),

  // Staff & Team Management
  getStaffList: () => apiClient.get('/admin/staff').then((res) => res.data),
  updateStaff: (id, data) => apiClient.put(`/admin/staff/${id}`, data).then((res) => res.data),
  revokeStaffSessions: (id) => apiClient.post(`/admin/staff/${id}/revoke`).then((res) => res.data),
  resetStaffPassword: (id, data) => apiClient.post(`/admin/staff/${id}/reset-password`, data).then((res) => res.data),
  getStaffInvitations: () => apiClient.get('/admin/invitations').then((res) => res.data),
  sendStaffInvitation: (data) => apiClient.post('/admin/invitations', data).then((res) => res.data),
  cancelStaffInvitation: (id) => apiClient.delete(`/admin/invitations/${id}`).then((res) => res.data),

  // RBAC Custom Roles
  getRoles: () => apiClient.get('/admin/roles').then((res) => res.data),
  createRole: (data) => apiClient.post('/admin/roles', data).then((res) => res.data),
  updateRole: (id, data) => apiClient.put(`/admin/roles/${id}`, data).then((res) => res.data),
  deleteRole: (id) => apiClient.delete(`/admin/roles/${id}`).then((res) => res.data),

  // Audit Logs
  getAuditLogs: (params) => apiClient.get('/admin/audit-logs', { params }).then((res) => res.data),

  // System & Health
  getSystemDiagnostics: () => apiClient.get('/admin/system/diagnostics').then((res) => res.data),
  triggerSystemBackup: () => apiClient.post('/admin/system/backup').then((res) => res.data),

  // Staff Portal
  getStaffProducts: (params) => apiClient.get('/staff/products', { params }).then((res) => res.data),
  updateStock: (id, stock) => apiClient.patch(`/staff/products/${id}/stock`, { stock }).then((res) => res.data),
  getStaffOrders: (params) => apiClient.get('/staff/orders', { params }).then((res) => res.data),
  getStaffOrder: (id) => apiClient.get(`/staff/orders/${id}`).then((res) => res.data),
  updateOrderStatus: (id, status) => apiClient.patch(`/staff/orders/${id}/status`, { status }).then((res) => res.data),
};

export default api;
