import type { Product, Order, HomeCategory } from '../types';
import {
  localGetProducts,
  localGetProduct,
  localAddProduct,
  localUpdateProduct,
  localDeleteProduct,
  localGetAllOrders,
  localGetOrdersByUser,
  localGetOrderById,
  localUpdateOrderStatus,
  localRequestRefund,
  localProcessRefund,
  localGetAllUsers,
  localModifyUser,
  localGetSettings,
  localUpdateSettings,
  localGetApprovals,
  localCreateApproval,
  localDecideApproval,
  localGetLogs,
  localGetWishlistIds,
  localToggleWishlist,
  localGetReviews,
  localAddReview,
  localGetHomeCategories,
  localUpdateHomeCategories,
  localGetCoupons,
  localCreateCoupon,
  localDeleteCoupon,
  localValidateCoupon,
  localGetDashboardStats,
  localExportCSV,
  localUpdateProfile,
  localGetSession,
} from './localStore';
import { generateInvoice } from './pdfService';
import { fetchLocationByPincode } from './pincodeService';
import { getStylistRecommendation } from './aiService';

/**
 * Pure frontend API adapter backed by localStorage (src/services/localStore.ts).
 * Zero backend server required — every route resolves instantaneously in the browser.
 */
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
    homeCategories: '/content/home-categories',
  },
  admin: {
    stats: '/admin/stats',
    products: '/admin/products',
    orders: '/admin/orders',
    status: '/admin/orders/status',
    users: '/admin/users',
    refunds: '/admin/refunds',
  },
};

const ok = <T>(data: T) => Promise.resolve({ data, status: 200 });

export const api = {
  defaults: { baseURL: 'local://chronostyle' },

  async get<T = any>(url: string, _config?: any): Promise<{ data: T; status: number }> {
    const cleanUrl = url.split('?')[0];

    if (cleanUrl === '/products') return ok(localGetProducts() as unknown as T);
    if (cleanUrl.startsWith('/products/') && cleanUrl.endsWith('/reviews')) {
      const id = cleanUrl.split('/')[2];
      return ok(localGetReviews(id) as unknown as T);
    }
    if (cleanUrl.startsWith('/products/')) {
      const id = cleanUrl.split('/')[2];
      return ok(localGetProduct(id) as unknown as T);
    }
    if (cleanUrl === '/orders/my-orders') {
      const session = localGetSession();
      return ok((session ? localGetOrdersByUser(session.id) : []) as unknown as T);
    }
    if (cleanUrl === '/orders') return ok(localGetAllOrders() as unknown as T);
    if (cleanUrl === '/content/home-categories') return ok(localGetHomeCategories() as unknown as T);
    if (cleanUrl === '/coupons') return ok(localGetCoupons() as unknown as T);
    if (cleanUrl === '/wishlist') {
      const session = localGetSession();
      const ids = localGetWishlistIds(session?.id);
      const products = localGetProducts().filter(p => ids.includes(p.id));
      return ok(products as unknown as T);
    }
    if (cleanUrl === '/system/settings' || cleanUrl === '/config') {
      return ok(localGetSettings() as unknown as T);
    }
    if (cleanUrl === '/admin/stats') return ok(localGetDashboardStats() as unknown as T);
    if (cleanUrl === '/admin/users') return ok(localGetAllUsers() as unknown as T);
    if (cleanUrl === '/admin/logs') return ok(localGetLogs() as unknown as T);
    if (cleanUrl === '/admin/approvals') {
      return ok(localGetApprovals().filter((a: any) => a.status === 'PENDING') as unknown as T);
    }
    if (cleanUrl === '/admin/refunds') {
      return ok(localGetAllOrders().filter(o => o.refundStatus === 'REQUESTED') as unknown as T);
    }
    if (cleanUrl === '/address/autocomplete') {
      return ok({ suggestions: [] } as unknown as T);
    }

    return ok(null as unknown as T);
  },

  async post<T = any>(url: string, body?: any, _config?: any): Promise<{ data: T; status: number }> {
    const cleanUrl = url.split('?')[0];

    if (cleanUrl.startsWith('/products/') && cleanUrl.endsWith('/reviews')) {
      const id = cleanUrl.split('/')[2];
      const review = localAddReview(id, Number(body?.rating) || 5, String(body?.comment || ''));
      return ok({ success: true, review } as unknown as T);
    }
    if (cleanUrl === '/wishlist/toggle') {
      const session = localGetSession();
      const ids = localToggleWishlist(session?.id, String(body?.productId || ''));
      return ok({ success: true, productIds: ids } as unknown as T);
    }
    if (cleanUrl === '/content/home-categories') {
      localUpdateHomeCategories(body as HomeCategory[]);
      return ok({ success: true } as unknown as T);
    }
    if (cleanUrl === '/coupons') {
      const created = localCreateCoupon(body || {});
      return ok(created as unknown as T);
    }
    if (cleanUrl === '/coupons/validate') {
      const result = localValidateCoupon(String(body?.code || ''), Number(body?.orderAmount) || 0);
      if (!result.valid) {
        const err: any = new Error(result.message);
        err.response = { data: { message: result.message } };
        throw err;
      }
      return ok({ valid: true, discount: result.discount } as unknown as T);
    }
    if (cleanUrl === '/address/check-delivery') {
      const pin = String(body?.pincode || '');
      if (!/^\d{6}$/.test(pin)) {
        return ok({ available: false, message: 'Please enter a valid 6-digit pincode.' } as unknown as T);
      }
      const loc = await fetchLocationByPincode(pin);
      return ok({
        available: true,
        cod: true,
        type: 'STANDARD',
        message: loc
          ? `Delivery available to ${loc.city}, ${loc.state} (3-5 days). COD available.`
          : 'Delivery available to this pincode (3-5 business days). COD available.',
      } as unknown as T);
    }
    if (cleanUrl === '/chat') {
      const reply = await getStylistRecommendation(String(body?.message || ''));
      return ok({ reply } as unknown as T);
    }
    if (cleanUrl === '/admin/products') {
      const created = localAddProduct(body);
      return ok({ success: true, product: created } as unknown as T);
    }
    if (cleanUrl === '/admin/orders/status') {
      const updated = localUpdateOrderStatus(body?.orderId, body?.status);
      return ok({ success: true, order: updated } as unknown as T);
    }
    if (cleanUrl === '/admin/users/modify') {
      const users = localModifyUser(body?.uid, body?.action);
      return ok({ success: true, users } as unknown as T);
    }
    if (cleanUrl === '/admin/system') {
      const settings = localUpdateSettings(body || {});
      return ok({ success: true, settings } as unknown as T);
    }
    if (cleanUrl === '/admin/approvals/create') {
      const req = localCreateApproval(body?.type, body?.data);
      return ok({ success: true, request: req } as unknown as T);
    }
    if (cleanUrl === '/admin/approvals/decide') {
      localDecideApproval(body?.requestId, body?.decision);
      return ok({ success: true } as unknown as T);
    }
    if (cleanUrl === '/admin/refund-decision') {
      localProcessRefund(body?.orderId, body?.decision);
      return ok({ success: true } as unknown as T);
    }
    if (cleanUrl === '/payment/refund-request') {
      localRequestRefund(body?.orderId, body?.reason || 'Requested by customer');
      return ok({ success: true } as unknown as T);
    }
    if (cleanUrl === '/users/profile') {
      const user = localUpdateProfile(body || {});
      return ok({ success: true, user } as unknown as T);
    }
    if (cleanUrl === '/email/welcome' || cleanUrl === '/email/eye-test') {
      return ok({ success: true, mode: 'frontend-only' } as unknown as T);
    }

    return ok({ success: true } as unknown as T);
  },

  async put<T = any>(url: string, body?: any): Promise<{ data: T; status: number }> {
    if (url.startsWith('/admin/products/')) {
      const id = url.split('/')[3];
      const updated = localUpdateProduct(id, body || {});
      return ok(updated as unknown as T);
    }
    return ok({ success: true } as unknown as T);
  },

  async delete<T = any>(url: string): Promise<{ data: T; status: number }> {
    if (url.startsWith('/admin/products/')) {
      const id = url.split('/')[3];
      localDeleteProduct(id);
      return ok({ success: true } as unknown as T);
    }
    if (url.startsWith('/coupons/')) {
      const id = url.split('/')[2];
      localDeleteCoupon(id);
      return ok({ success: true } as unknown as T);
    }
    return ok({ success: true } as unknown as T);
  },
};

// --- API HELPER METHODS (All client-side) ---

export const downloadOrderInvoice = async (orderId: string) => {
  const order = localGetOrderById(orderId);
  if (!order) {
    alert('Order not found.');
    return;
  }
  generateInvoice(
    order.id,
    {
      name: order.user.name,
      email: order.user.email,
      address: order.user.address || '',
      city: order.user.city || '',
      zip: order.user.zip || '',
    },
    order.items,
    order.total
  );
};

export const requestOrderRefund = async (orderId: string, reason: string) => {
  localRequestRefund(orderId, reason);
  return { data: { success: true } };
};

export const getAdminRefundRequests = async (): Promise<Order[]> => {
  return localGetAllOrders().filter(o => o.refundStatus === 'REQUESTED');
};

export const processAdminRefund = async (orderId: string, decision: 'APPROVE' | 'REJECT') => {
  localProcessRefund(orderId, decision);
  return { data: { success: true } };
};

export const exportAdminData = async (type: 'orders' | 'refunds') => {
  localExportCSV(type);
};

export const getAdminUsers = async () => localGetAllUsers();

export const modifyAdminUser = async (uid: string, action: string) => {
  return { data: { success: true, users: localModifyUser(uid, action) } };
};

export const getSystemSettings = async () => localGetSettings();

export const updateSystemSettings = async (settings: any) => {
  return { data: { success: true, settings: localUpdateSettings(settings) } };
};

export const createApprovalRequest = async (type: string, data: any) => {
  return { data: { success: true, request: localCreateApproval(type, data) } };
};

export const getPendingApprovals = async () => {
  return localGetApprovals().filter((a: any) => a.status === 'PENDING');
};

export const decideApproval = async (requestId: string, decision: 'APPROVED' | 'REJECTED') => {
  localDecideApproval(requestId, decision);
  return { data: { success: true } };
};

export const getAuditLogs = async () => localGetLogs();

export const getWishlist = async (): Promise<Product[]> => {
  const session = localGetSession();
  const ids = localGetWishlistIds(session?.id);
  return localGetProducts().filter(p => ids.includes(p.id));
};

export const toggleWishlist = async (
  productId: string
): Promise<{ success: boolean; productIds: string[] }> => {
  const session = localGetSession();
  const productIds = localToggleWishlist(session?.id, productId);
  return { success: true, productIds };
};

export const updateProfile = async (data: {
  age?: string;
  gender?: string;
  dob?: string;
  anniversary?: string;
}) => {
  const user = localUpdateProfile(data);
  return { success: true, user };
};
