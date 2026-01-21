
import axios from 'axios';
import { auth } from '../firebase';
import { ENV } from '../config/env';
import type { Product } from '../types';

const API_URL = ENV.API_URL;

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor: Attach ID Token for protected routes
api.interceptors.request.use(async (config) => {
    const url = config.url || '';
    if (
      url.includes('/admin') ||
      url.includes('/payment') ||
      url.includes('/orders') ||
      url.includes('/wishlist') ||
      url.includes('/reviews') ||
      url.includes('/content') ||
      url.includes('/coupons')
    ) {
        const user = auth?.currentUser;
        if (user) {
            const token = await user.getIdToken();
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
});

// Response Interceptor
api.interceptors.response.use(
  async (response) => {
    const delay = response.config.url?.includes('chat') ? 300 : 500;
    await new Promise(resolve => setTimeout(resolve, delay));
    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export const endpoints = {
  products: '/products',
  product: (id: string) => `/products/${id}`,
  orders: '/orders',
  ordersMy: '/orders/my-orders',
   productReviews: (id: string) => `/products/${id}/reviews`,
   wishlist: '/wishlist',
   wishlistToggle: '/wishlist/toggle',
  createOrder: '/create-order',
  generateCertificate: '/certificate',
  chat: '/chat',
  email: {
    welcome: '/email/welcome',
    eyeTest: '/email/eye-test',
  },
  content: {
    homeCategories: '/content/home-categories'
  },
  admin: {
    stats: '/admin/stats',
    products: '/admin/products',
    orders: '/admin/orders', // if I had a specific admin orders route, but I'll use public for now or assume filter
    status: '/admin/orders/status',
    users: '/admin/users',
    refunds: '/admin/refunds'
  }
};

// --- API HELPER METHODS ---

export const downloadOrderInvoice = async (orderId: string) => {
  try {
    const response = await api.get(`/payment/invoice/${orderId}`, {
      responseType: 'blob'
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Invoice_${orderId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  } catch (error) {
    console.error("Download failed", error);
    alert("Could not download invoice.");
  }
};

export const requestOrderRefund = async (orderId: string, reason: string) => {
  return api.post('/payment/refund-request', { orderId, reason });
};

// Admin Methods
export const getAdminRefundRequests = async () => {
    const res = await api.get('/admin/refunds');
    return res.data;
};

export const processAdminRefund = async (orderId: string, decision: 'APPROVE' | 'REJECT') => {
    return api.post('/admin/refund-decision', { orderId, decision });
};

export const exportAdminData = async (type: 'orders' | 'refunds') => {
    const response = await api.get(`/admin/export?type=${type}`, {
        responseType: 'blob'
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `OptiStyle_${type}_Export.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
};

export const getAdminUsers = async () => {
    const res = await api.get('/admin/users');
    return res.data;
};

export const modifyAdminUser = async (uid: string, action: string) => {
    return api.post('/admin/users/modify', { uid, action });
};

export const getSystemSettings = async () => {
    const res = await api.get('/system/settings');
    return res.data;
};

export const updateSystemSettings = async (settings: any) => {
    return api.post('/admin/system', settings);
};

export const createApprovalRequest = async (type: string, data: any) => {
    return api.post('/admin/approvals/create', { type, data });
};

export const getPendingApprovals = async () => {
    const res = await api.get('/admin/approvals');
    return res.data;
};

export const decideApproval = async (requestId: string, decision: 'APPROVED' | 'REJECTED') => {
    return api.post('/admin/approvals/decide', { requestId, decision });
};

export const getAuditLogs = async () => {
    const res = await api.get('/admin/logs');
    return res.data;
};

export const getWishlist = async (): Promise<Product[]> => {
  const res = await api.get(endpoints.wishlist);
  return res.data as Product[];
};

export const toggleWishlist = async (
  productId: string
): Promise<{ success: boolean; productIds: string[] }> => {
  const res = await api.post(endpoints.wishlistToggle, { productId });
  return res.data as { success: boolean; productIds: string[] };
};
