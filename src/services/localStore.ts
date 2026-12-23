import {
  Product,
  Order,
  User,
  Address,
  Review,
  Coupon,
  HomeCategory,
  SystemSettings,
  CartItem,
} from '../types';
import { DEFAULT_WATCH_PRODUCTS, DEFAULT_HOME_CATEGORIES } from '../constants';

// Storage keys
const KEYS = {
  PRODUCTS: 'chronostyle_db_products_v1',
  CATEGORIES: 'chronostyle_db_categories_v1',
  USERS: 'chronostyle_db_users_v1',
  SESSION: 'chronostyle_db_session_v1',
  ORDERS: 'chronostyle_db_orders_v1',
  ADDRESSES: 'chronostyle_db_addresses_v1',
  WISHLIST: 'chronostyle_db_wishlist_v1',
  REVIEWS: 'chronostyle_db_reviews_v1',
  COUPONS: 'chronostyle_db_coupons_v1',
  SETTINGS: 'chronostyle_db_settings_v1',
  LOGS: 'chronostyle_db_logs_v1',
  APPROVALS: 'chronostyle_db_approvals_v1',
  NOTIFICATIONS: 'chronostyle_db_notifications_v1',
};

export const STORE_UPDATE_EVENT = 'chronostyle_store_update';

const emitUpdate = (collection: string) => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(STORE_UPDATE_EVENT, { detail: { collection } }));
  }
};

export const subscribeStore = (callback: (collection?: string) => void) => {
  const handler = (e: Event) => {
    const custom = e as CustomEvent<{ collection?: string }>;
    callback(custom.detail?.collection);
  };
  window.addEventListener(STORE_UPDATE_EVENT, handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener(STORE_UPDATE_EVENT, handler);
    window.removeEventListener('storage', handler);
  };
};

const readJSON = <T>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
};

const writeJSON = <T>(key: string, value: T, collection: string) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    emitUpdate(collection);
  } catch (e) {
    console.warn(`[localStore] Failed to persist ${key}`, e);
  }
};

// Default seed data
const DEFAULT_COUPONS: Coupon[] = [
  {
    id: 'cpn_chrono10',
    code: 'CHRONO10',
    type: 'percentage',
    value: 10,
    minOrderValue: 1500,
    maxDiscount: 5000,
    isActive: true,
    usageCount: 0,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cpn_luxury2000',
    code: 'LUXURY2000',
    type: 'fixed',
    value: 2000,
    minOrderValue: 20000,
    isActive: true,
    usageCount: 0,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cpn_welcome500',
    code: 'WELCOME500',
    type: 'fixed',
    value: 500,
    minOrderValue: 2500,
    isActive: true,
    usageCount: 0,
    createdAt: new Date().toISOString(),
  },
];

const DEFAULT_SETTINGS: SystemSettings = {
  maintenanceMode: false,
  allowCheckout: true,
  aiEnabled: true,
  gstEnabled: true,
  bannerMessage: '',
};

interface StoredUser extends User {
  password?: string;
}

const DEFAULT_USERS: StoredUser[] = [
  {
    id: 'admin_default',
    name: 'ChronoStyle Admin',
    email: 'admin@chronostyle.in',
    password: 'password123',
    role: 'admin',
    isDisabled: false,
    lastLogin: new Date().toISOString(),
  },
  {
    id: 'admin_legacy',
    name: 'ChronoStyle Owner',
    email: 'chronostyle.india@gmail.com',
    password: 'password123',
    role: 'admin',
    isDisabled: false,
    lastLogin: new Date().toISOString(),
  },
];

// --- PRODUCTS ---
export const localGetProducts = (): Product[] => {
  const saved = readJSON<Product[] | null>(KEYS.PRODUCTS, null);
  if (!saved || !Array.isArray(saved) || saved.length === 0) {
    writeJSON(KEYS.PRODUCTS, DEFAULT_WATCH_PRODUCTS, 'products');
    return [...DEFAULT_WATCH_PRODUCTS];
  }
  return saved;
};

export const localGetProduct = (id: string): Product | null => {
  return localGetProducts().find(p => p.id === id) || null;
};

export const localAddProduct = (product: Omit<Product, 'id'>): Product => {
  const products = localGetProducts();
  const newProduct: Product = {
    ...product,
    id: `watch_${Date.now()}`,
    price: Number(product.price) || 0,
    stock: Number(product.stock) || 0,
    rating: Number(product.rating) || 5,
    reviews: product.reviews || 0,
    colors: product.colors || ['black'],
    brand: product.brand || 'ChronoStyle',
  };
  writeJSON(KEYS.PRODUCTS, [newProduct, ...products], 'products');
  localAddLog('ADD_PRODUCT', `Added watch "${newProduct.name}" (${newProduct.id})`);
  return newProduct;
};

export const localUpdateProduct = (id: string, updates: Partial<Product>): Product | null => {
  const products = localGetProducts();
  let updated: Product | null = null;
  const next = products.map(p => {
    if (p.id !== id) return p;
    updated = { ...p, ...updates, id };
    return updated;
  });
  writeJSON(KEYS.PRODUCTS, next, 'products');
  if (updated) {
    localAddLog('UPDATE_PRODUCT', `Updated watch "${(updated as Product).name}" (${id})`);
  }
  return updated;
};

export const localDeleteProduct = (id: string): boolean => {
  const products = localGetProducts();
  const next = products.filter(p => p.id !== id);
  writeJSON(KEYS.PRODUCTS, next, 'products');
  localAddLog('DELETE_PRODUCT', `Deleted watch ${id}`);
  return true;
};

export const localReduceStock = (items: CartItem[]) => {
  const products = localGetProducts();
  const next = products.map(p => {
    const purchased = items.filter(i => i.id === p.id).reduce((s, i) => s + i.quantity, 0);
    if (!purchased) return p;
    return { ...p, stock: Math.max(0, p.stock - purchased) };
  });
  writeJSON(KEYS.PRODUCTS, next, 'products');
};

// --- CATEGORIES ---
export const localGetHomeCategories = (): HomeCategory[] => {
  const saved = readJSON<HomeCategory[] | null>(KEYS.CATEGORIES, null);
  if (!saved || !Array.isArray(saved) || saved.length === 0) {
    writeJSON(KEYS.CATEGORIES, DEFAULT_HOME_CATEGORIES, 'categories');
    return [...DEFAULT_HOME_CATEGORIES];
  }
  return saved;
};

export const localUpdateHomeCategories = (categories: HomeCategory[]) => {
  writeJSON(KEYS.CATEGORIES, categories, 'categories');
  localAddLog('UPDATE_CATEGORIES', `Updated ${categories.length} home categories`);
};

// --- AUTH / USERS ---
const getStoredUsers = (): StoredUser[] => {
  const saved = readJSON<StoredUser[] | null>(KEYS.USERS, null);
  if (!saved || !Array.isArray(saved) || saved.length === 0) {
    writeJSON(KEYS.USERS, DEFAULT_USERS, 'users');
    return [...DEFAULT_USERS];
  }
  return saved;
};

const stripPassword = (u: StoredUser): User => {
  const { password: _pw, ...rest } = u;
  return rest;
};

export const localGetSession = (): User | null => {
  return readJSON<User | null>(KEYS.SESSION, null);
};

export const localSetSession = (user: User | null) => {
  writeJSON(KEYS.SESSION, user, 'session');
};

export const localLogin = (email: string, password: string): User => {
  const users = getStoredUsers();
  const normalized = email.trim().toLowerCase();
  const found = users.find(u => u.email.toLowerCase() === normalized);
  if (!found) {
    throw new Error('No account found with this email.');
  }
  if (found.isDisabled) {
    throw new Error('This account has been disabled.');
  }
  if (found.password && found.password !== password) {
    throw new Error('Incorrect password.');
  }
  found.lastLogin = new Date().toISOString();
  writeJSON(KEYS.USERS, users, 'users');
  const publicUser = stripPassword(found);
  localSetSession(publicUser);
  return publicUser;
};

export const localRegister = (email: string, password: string, name: string): User => {
  const users = getStoredUsers();
  const normalized = email.trim().toLowerCase();
  if (users.some(u => u.email.toLowerCase() === normalized)) {
    throw new Error('Email is already in use.');
  }
  if (password.length < 6) {
    throw new Error('Password should be at least 6 characters.');
  }
  const role: 'user' | 'admin' =
    normalized === 'chronostyle.india@gmail.com' || normalized === 'admin@chronostyle.in'
      ? 'admin'
      : 'user';
  const newUser: StoredUser = {
    id: `user_${Date.now()}`,
    name: name.trim() || normalized.split('@')[0],
    email: normalized,
    password,
    role,
    isDisabled: false,
    lastLogin: new Date().toISOString(),
  };
  writeJSON(KEYS.USERS, [...users, newUser], 'users');
  const publicUser = stripPassword(newUser);
  localSetSession(publicUser);
  localPushNotification(
    publicUser.id,
    'Welcome to ChronoStyle',
    'Your account is ready. Use code CHRONO10 for 10% off your first timepiece.',
    'promo'
  );
  return publicUser;
};

export const localGoogleLogin = (): User => {
  const users = getStoredUsers();
  const email = 'collector@chronostyle.in';
  let found = users.find(u => u.email === email);
  if (!found) {
    found = {
      id: 'google_demo_user',
      name: 'ChronoStyle Collector',
      email,
      role: 'user',
      isDisabled: false,
      lastLogin: new Date().toISOString(),
    };
    writeJSON(KEYS.USERS, [...users, found], 'users');
  }
  const publicUser = stripPassword(found);
  localSetSession(publicUser);
  return publicUser;
};

export const localUpdateProfile = (updates: Partial<User>): User | null => {
  const session = localGetSession();
  if (!session) return null;
  const users = getStoredUsers();
  const updatedUsers = users.map(u => (u.id === session.id ? { ...u, ...updates } : u));
  writeJSON(KEYS.USERS, updatedUsers, 'users');
  const nextSession = { ...session, ...updates };
  localSetSession(nextSession);
  return nextSession;
};

export const localGetAllUsers = (): User[] => getStoredUsers().map(stripPassword);

export const localModifyUser = (uid: string, action: string): User[] => {
  const users = getStoredUsers();
  const next = users.map(u => {
    if (u.id !== uid) return u;
    if (action === 'disable' || action === 'block') return { ...u, isDisabled: true };
    if (action === 'enable' || action === 'unblock') return { ...u, isDisabled: false };
    if (action === 'promote') return { ...u, role: 'admin' as const };
    if (action === 'demote') return { ...u, role: 'user' as const };
    return u;
  });
  writeJSON(KEYS.USERS, next, 'users');
  localAddLog('MODIFY_USER', `Action "${action}" on user ${uid}`);
  return next.map(stripPassword);
};

// --- ADDRESSES ---
export const localGetAddresses = (userId: string): Address[] => {
  const map = readJSON<Record<string, Address[]>>(KEYS.ADDRESSES, {});
  return map[userId] || [];
};

export const localSaveAddress = (userId: string, address: Omit<Address, 'id'>): Address => {
  const map = readJSON<Record<string, Address[]>>(KEYS.ADDRESSES, {});
  const current = map[userId] || [];
  const next = address.isDefault ? current.map(a => ({ ...a, isDefault: false })) : [...current];
  const created: Address = { ...address, id: `addr_${Date.now()}` };
  map[userId] = [created, ...next];
  writeJSON(KEYS.ADDRESSES, map, 'addresses');
  return created;
};

export const localDeleteAddress = (userId: string, addressId: string) => {
  const map = readJSON<Record<string, Address[]>>(KEYS.ADDRESSES, {});
  map[userId] = (map[userId] || []).filter(a => a.id !== addressId);
  writeJSON(KEYS.ADDRESSES, map, 'addresses');
};

// --- WISHLIST ---
export const localGetWishlistIds = (userId?: string | null): string[] => {
  const key = userId || 'guest';
  const map = readJSON<Record<string, string[]>>(KEYS.WISHLIST, {});
  return map[key] || [];
};

export const localToggleWishlist = (userId: string | undefined | null, productId: string): string[] => {
  const key = userId || 'guest';
  const map = readJSON<Record<string, string[]>>(KEYS.WISHLIST, {});
  const current = map[key] || [];
  const next = current.includes(productId)
    ? current.filter(id => id !== productId)
    : [...current, productId];
  map[key] = next;
  writeJSON(KEYS.WISHLIST, map, 'wishlist');
  return next;
};

// --- REVIEWS ---
export const localGetReviews = (productId: string): Review[] => {
  const map = readJSON<Record<string, Review[]>>(KEYS.REVIEWS, {});
  return map[productId] || [];
};

export const localAddReview = (productId: string, rating: number, comment: string): Review => {
  const session = localGetSession();
  const userId = session?.id || 'guest';
  const userName = session?.name || 'Verified Collector';
  const orders = localGetOrdersByUser(userId);
  const verifiedPurchase = orders.some(o => o.items.some(i => i.id === productId));

  const map = readJSON<Record<string, Review[]>>(KEYS.REVIEWS, {});
  const existing = map[productId] || [];
  const now = new Date().toISOString();
  const review: Review = {
    id: `rev_${Date.now()}`,
    productId,
    userId,
    userName,
    rating,
    comment,
    verifiedPurchase,
    createdAt: now,
    updatedAt: now,
  };
  map[productId] = [review, ...existing.filter(r => r.userId !== userId)];
  writeJSON(KEYS.REVIEWS, map, 'reviews');
  return review;
};

// --- COUPONS ---
export const localGetCoupons = (): Coupon[] => {
  const saved = readJSON<Coupon[] | null>(KEYS.COUPONS, null);
  if (!saved || !Array.isArray(saved) || saved.length === 0) {
    writeJSON(KEYS.COUPONS, DEFAULT_COUPONS, 'coupons');
    return [...DEFAULT_COUPONS];
  }
  return saved;
};

export const localCreateCoupon = (coupon: Partial<Coupon>): Coupon => {
  const coupons = localGetCoupons();
  const created: Coupon = {
    id: `cpn_${Date.now()}`,
    code: (coupon.code || 'PROMO').toUpperCase().trim(),
    type: coupon.type || 'fixed',
    value: Number(coupon.value) || 0,
    minOrderValue: Number(coupon.minOrderValue) || 0,
    maxDiscount: coupon.maxDiscount ? Number(coupon.maxDiscount) : undefined,
    isActive: coupon.isActive !== undefined ? coupon.isActive : true,
    usageCount: 0,
    maxUsage: coupon.maxUsage ? Number(coupon.maxUsage) : undefined,
    createdAt: new Date().toISOString(),
    expiresAt: coupon.expiresAt,
  };
  writeJSON(KEYS.COUPONS, [created, ...coupons], 'coupons');
  localAddLog('CREATE_COUPON', `Created coupon ${created.code}`);
  return created;
};

export const localDeleteCoupon = (id: string) => {
  const next = localGetCoupons().filter(c => c.id !== id);
  writeJSON(KEYS.COUPONS, next, 'coupons');
  localAddLog('DELETE_COUPON', `Deleted coupon ${id}`);
};

export const localValidateCoupon = (code: string, orderAmount: number) => {
  const normalized = code.trim().toUpperCase();
  const coupon = localGetCoupons().find(c => c.code === normalized && c.isActive);
  if (!coupon) {
    return { valid: false, message: 'Invalid or expired coupon code.' };
  }
  if (coupon.minOrderValue && orderAmount < coupon.minOrderValue) {
    return { valid: false, message: `Minimum order of ₹${coupon.minOrderValue} required for ${coupon.code}.` };
  }
  let discount = coupon.type === 'percentage'
    ? Math.round((orderAmount * coupon.value) / 100)
    : coupon.value;
  if (coupon.maxDiscount && discount > coupon.maxDiscount) {
    discount = coupon.maxDiscount;
  }
  discount = Math.min(discount, orderAmount);
  return { valid: true, discount, coupon };
};

// --- ORDERS & REFUNDS ---
export const localGetAllOrders = (): Order[] => {
  return readJSON<Order[]>(KEYS.ORDERS, []);
};

export const localGetOrdersByUser = (userId: string): Order[] => {
  return localGetAllOrders().filter(o => o.userId === userId);
};

export const localGetOrderById = (orderId: string): Order | null => {
  return localGetAllOrders().find(o => o.id === orderId) || null;
};

export const localCreateOrder = (payload: {
  total: number;
  items: CartItem[];
  paymentMethod: 'ONLINE' | 'COD';
  user: Order['user'];
}): Order => {
  const session = localGetSession();
  const userId = session?.id || 'guest';
  const orderId = `CS${Date.now().toString().slice(-8)}`;
  const invoiceNumber = `INV-${new Date().getFullYear()}-${orderId.slice(-4)}`;

  const totalAmount = Number(payload.total) || 0;
  const taxableAmount = Number((totalAmount / 1.18).toFixed(2));
  const gstAmount = Number((totalAmount - taxableAmount).toFixed(2));

  const newOrder: Order = {
    id: orderId,
    invoiceNumber,
    paymentId: payload.paymentMethod === 'ONLINE' ? `PAY_${Date.now()}` : undefined,
    userId,
    user: payload.user,
    items: payload.items.map(i => ({ ...i, prescriptionFile: undefined })),
    total: totalAmount,
    taxBreakdown: {
      taxableAmount,
      gstAmount,
      totalAmount,
      cgst: Number((gstAmount / 2).toFixed(2)),
      sgst: Number((gstAmount / 2).toFixed(2)),
      igst: 0,
      isInterState: false,
      rate: 18,
    },
    currency: 'INR',
    paymentMethod: payload.paymentMethod,
    status: payload.paymentMethod === 'COD' ? 'cod_pending' : 'paid',
    refundStatus: 'NONE',
    date: new Date().toISOString(),
  };

  const orders = localGetAllOrders();
  writeJSON(KEYS.ORDERS, [newOrder, ...orders], 'orders');
  localReduceStock(payload.items);
  localPushNotification(
    userId,
    `Order Confirmed #${orderId}`,
    `Your ChronoStyle order of ₹${totalAmount.toLocaleString('en-IN')} has been placed.`,
    'order_status'
  );
  return newOrder;
};

export const localUpdateOrderStatus = (orderId: string, status: Order['status']): Order | null => {
  const orders = localGetAllOrders();
  let updated: Order | null = null;
  const next = orders.map(o => {
    if (o.id !== orderId) return o;
    updated = { ...o, status };
    return updated;
  });
  writeJSON(KEYS.ORDERS, next, 'orders');
  if (updated) {
    const o = updated as Order;
    localPushNotification(
      o.userId,
      `Order #${orderId} ${status.toUpperCase()}`,
      `Your order status has been updated to ${status.replace('_', ' ')}.`,
      'order_status'
    );
    localAddLog('UPDATE_ORDER_STATUS', `Order ${orderId} -> ${status}`);
  }
  return updated;
};

export const localRequestRefund = (orderId: string, reason: string) => {
  const orders = localGetAllOrders();
  const next = orders.map(o =>
    o.id === orderId
      ? { ...o, refundStatus: 'REQUESTED' as const, refundReason: reason, refundDate: new Date().toISOString() }
      : o
  );
  writeJSON(KEYS.ORDERS, next, 'orders');
  localAddLog('REFUND_REQUEST', `Refund requested for ${orderId}: ${reason}`);
};

export const localProcessRefund = (orderId: string, decision: 'APPROVE' | 'REJECT') => {
  const orders = localGetAllOrders();
  const next = orders.map(o =>
    o.id === orderId
      ? {
          ...o,
          refundStatus: decision === 'APPROVE' ? ('REFUNDED' as const) : ('REJECTED' as const),
          status: decision === 'APPROVE' ? ('refunded' as const) : o.status,
        }
      : o
  );
  writeJSON(KEYS.ORDERS, next, 'orders');
  localAddLog('REFUND_DECISION', `Refund ${decision}D for order ${orderId}`);
};

// --- SYSTEM SETTINGS ---
const REMOVED_DEFAULT_BANNER =
  'Complimentary Insured Shipping on All Watches • Use Code CHRONO10 for 10% Off';

export const localGetSettings = (): SystemSettings => {
  const merged = { ...DEFAULT_SETTINGS, ...readJSON<Partial<SystemSettings>>(KEYS.SETTINGS, {}) };
  if (merged.bannerMessage === REMOVED_DEFAULT_BANNER) {
    merged.bannerMessage = '';
  }
  return merged;
};

export const localUpdateSettings = (updates: Partial<SystemSettings>): SystemSettings => {
  const next = { ...localGetSettings(), ...updates };
  writeJSON(KEYS.SETTINGS, next, 'settings');
  localAddLog('UPDATE_SETTINGS', 'Updated system settings');
  return next;
};

// --- AUDIT LOGS ---
export const localGetLogs = () => readJSON<any[]>(KEYS.LOGS, []);

export const localAddLog = (action: string, details: string) => {
  const session = localGetSession();
  const logs = localGetLogs();
  const entry = {
    id: `log_${Date.now()}`,
    adminId: session?.id || 'system',
    action,
    details,
    timestamp: new Date().toISOString(),
  };
  writeJSON(KEYS.LOGS, [entry, ...logs].slice(0, 100), 'logs');
};

// --- APPROVALS ---
export const localGetApprovals = () => readJSON<any[]>(KEYS.APPROVALS, []);

export const localCreateApproval = (type: string, data: any) => {
  const session = localGetSession();
  const approvals = localGetApprovals();
  const req = {
    id: `apr_${Date.now()}`,
    type,
    data,
    requesterId: session?.id || 'system',
    requesterName: session?.name || 'Admin',
    status: 'PENDING',
    createdAt: new Date().toISOString(),
  };
  writeJSON(KEYS.APPROVALS, [req, ...approvals], 'approvals');
  return req;
};

export const localDecideApproval = (requestId: string, decision: 'APPROVED' | 'REJECTED') => {
  const next = localGetApprovals().map(a =>
    a.id === requestId ? { ...a, status: decision } : a
  );
  writeJSON(KEYS.APPROVALS, next, 'approvals');
  localAddLog('APPROVAL_DECISION', `Request ${requestId} ${decision}`);
};

// --- NOTIFICATIONS ---
export interface LocalNotification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'order_status' | 'general' | 'promo';
  read: boolean;
  createdAt: string;
}

export const localGetNotifications = (userId: string): LocalNotification[] => {
  const all = readJSON<LocalNotification[]>(KEYS.NOTIFICATIONS, []);
  return all.filter(n => n.userId === userId).slice(0, 20);
};

export const localPushNotification = (
  userId: string,
  title: string,
  message: string,
  type: LocalNotification['type'] = 'general'
) => {
  const all = readJSON<LocalNotification[]>(KEYS.NOTIFICATIONS, []);
  const entry: LocalNotification = {
    id: `notif_${Date.now()}`,
    userId,
    title,
    message,
    type,
    read: false,
    createdAt: new Date().toISOString(),
  };
  writeJSON(KEYS.NOTIFICATIONS, [entry, ...all].slice(0, 100), 'notifications');
};

export const localMarkNotificationRead = (id: string) => {
  const all = readJSON<LocalNotification[]>(KEYS.NOTIFICATIONS, []);
  const next = all.map(n => (n.id === id ? { ...n, read: true } : n));
  writeJSON(KEYS.NOTIFICATIONS, next, 'notifications');
};

export const localMarkAllNotificationsRead = (userId: string) => {
  const all = readJSON<LocalNotification[]>(KEYS.NOTIFICATIONS, []);
  const next = all.map(n => (n.userId === userId ? { ...n, read: true } : n));
  writeJSON(KEYS.NOTIFICATIONS, next, 'notifications');
};

// --- STATS ---
export const localGetDashboardStats = () => {
  const orders = localGetAllOrders();
  const products = localGetProducts();
  const users = localGetAllUsers();
  const validOrders = orders.filter(o => o.status !== 'failed' && o.status !== 'cancelled');
  const totalRevenue = validOrders.reduce((s, o) => s + (o.total || 0), 0);
  const codOrders = orders.filter(o => o.paymentMethod === 'COD');
  const onlineOrders = orders.filter(o => o.paymentMethod !== 'COD');

  return {
    totalRevenue,
    totalOrders: orders.length,
    pendingOrders: orders.filter(o => o.status === 'pending' || o.status === 'cod_pending').length,
    pendingCODRevenue: orders.filter(o => o.status === 'cod_pending').reduce((s, o) => s + (o.total || 0), 0),
    failedOrders: orders.filter(o => o.status === 'failed').length,
    totalUsers: users.length,
    lowStock: products.filter(p => p.stock < 10).length,
    paymentSplit: {
      cod: codOrders.length,
      online: onlineOrders.length,
    },
  };
};

// --- CSV EXPORT ---
export const localExportCSV = (type: 'orders' | 'refunds') => {
  const orders = localGetAllOrders();
  const rows = type === 'refunds'
    ? orders.filter(o => o.refundStatus && o.refundStatus !== 'NONE')
    : orders;

  const header = 'Order ID,Date,Customer,Email,Total (INR),Payment Method,Status,Refund Status';
  const lines = rows.map(o =>
    [
      o.id,
      new Date(o.date).toISOString(),
      `"${(o.user.name || '').replace(/"/g, '""')}"`,
      o.user.email || '',
      o.total,
      o.paymentMethod,
      o.status,
      o.refundStatus || 'NONE',
    ].join(',')
  );

  const csv = [header, ...lines].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `ChronoStyle_${type}_Export.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
};
