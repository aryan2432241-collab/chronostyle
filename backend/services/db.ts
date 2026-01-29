
import { db } from '../config/firebase.js';
import admin from 'firebase-admin';
import type { Order } from './store.js';
import type { Product, User, Review, Coupon } from '../../src/types/index.js';
import { generateProducts } from '../../src/constants.js';

// --- COLLECTIONS (Lazy Access Pattern) ---
const getOrdersCol = () => db.collection('orders');
const getProductsCol = () => db.collection('products');
const getRefundsCol = () => db.collection('refunds');
const getAnalyticsCol = () => db.collection('analytics');
export const getUsersCol = () => db.collection('users');
const getSystemCol = () => db.collection('system');
const getAuditCol = () => db.collection('audit_logs');
const getApprovalsCol = () => db.collection('approvals');
const getWishlistCol = () => db.collection('wishlists');
const getReviewsCol = () => db.collection('reviews');
const getContentCol = () => db.collection('content');
const getCouponsCol = () => db.collection('coupons');

// --- TYPES ---
export interface HomeCategory {
  id: string;
  title: string;
  image: string;
  link: string;
  active: boolean;
}

export interface ApprovalRequest {
  id: string;
  type: 'MAINTENANCE_TOGGLE' | 'REFUND_LARGE' | 'SENSITIVE_UPDATE';
  data: any;
  requesterId: string;
  requesterName: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  approverId?: string;
  approverName?: string;
  rejectionReason?: string;
}

// --- CACHE HELPERS ---

const createCache = <T>(duration: number) => {
  let cache: { data: T, timestamp: number } | null = null;
  return {
    get: () => cache,
    set: (data: T) => { cache = { data, timestamp: Date.now() }; },
    clear: () => { cache = null; },
    isValid: () => !!cache && (Date.now() - cache.timestamp < duration),
    isStale: () => !!cache && (Date.now() - cache.timestamp >= duration)
  };
};

const createMapCache = <T>(duration: number) => {
  const cache = new Map<string, { data: T, timestamp: number }>();
  return {
    get: (key: string) => cache.get(key),
    set: (key: string, data: T) => cache.set(key, { data, timestamp: Date.now() }),
    delete: (key: string) => cache.delete(key),
    clear: () => cache.clear(),
    isValid: (key: string) => {
      const item = cache.get(key);
      return !!item && (Date.now() - item.timestamp < duration);
    }
  };
};

// Caches
const categoriesCache = createCache<HomeCategory[]>(30 * 60 * 1000); // 30 mins
const systemSettingsCache = createCache<SystemConfig>(5 * 60 * 1000); // 5 mins
const ordersCache = createCache<Order[]>(2 * 60 * 1000); // 2 mins
const usersCache = createCache<User[]>(5 * 60 * 1000); // 5 mins
const couponsCache = createCache<Coupon[]>(10 * 60 * 1000); // 10 mins
const reviewsCache = createMapCache<Review[]>(10 * 60 * 1000); // 10 mins per product
const wishlistCache = createMapCache<string[]>(5 * 60 * 1000); // 5 mins per user
const userOrdersCache = createMapCache<Order[]>(2 * 60 * 1000); // 2 mins per user

// --- ORDERS ---

export const createOrderInDB = async (order: Order) => {
  try {
    // Create main order document
    await getOrdersCol().doc(order.id).set({
      ...order,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
    ordersCache.clear(); // Invalidate global orders
    if (order.userId) {
      userOrdersCache.delete(order.userId); // Invalidate user orders
    }

    // Update Analytics for dashboard
    await updateAnalytics(order.total || 0, order.paymentMethod);

    return true;
  } catch (error) {
    console.error("DB Create Order Error:", error);
    throw new Error("Database Write Failed");
  }
};

export const getOrderById = async (orderId: string): Promise<Order | null> => {
  const doc = await getOrdersCol().doc(orderId).get();
  if (!doc.exists) return null;
  return doc.data() as Order;
};

export const getOrderByRazorpayId = async (razorpayOrderId: string): Promise<Order | null> => {
  const snapshot = await getOrdersCol().where('razorpayOrderId', '==', razorpayOrderId).limit(1).get();
  if (snapshot.empty) return null;
  return snapshot.docs[0].data() as Order;
};

export const updateOrderInDB = async (orderId: string, updates: Partial<Order>) => {
  await getOrdersCol().doc(orderId).update({
    ...updates,
    updatedAt: new Date().toISOString()
  });
  ordersCache.clear(); // Invalidate
};

export const getAllOrders = async (): Promise<Order[]> => {
  if (ordersCache.isValid()) {
    console.log("✅ [CACHE HIT] Serving Orders from Memory");
    return ordersCache.get()!.data;
  }

  const snapshot = await getOrdersCol().orderBy('date', 'desc').get();
  const orders = snapshot.docs.map(doc => doc.data() as Order);

  ordersCache.set(orders);
  console.log("🔥 [CACHE MISS] Fetched Orders from Firebase");
  return orders;
};

export const getUserOrders = async (uid: string): Promise<Order[]> => {
  if (userOrdersCache.isValid(uid)) {
    return userOrdersCache.get(uid)!.data;
  }

  const snapshot = await getOrdersCol().where('userId', '==', uid).get();
  const orders = snapshot.docs.map(doc => doc.data() as Order);
  const sorted = orders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  userOrdersCache.set(uid, sorted);
  return sorted;
};

// --- PRODUCTS ---

let productCache: { data: any[], timestamp: number } | null = null;
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes
let isFetching = false;
let fetchPromise: Promise<any[]> | null = null;

const refreshProducts = async (): Promise<any[]> => {
  isFetching = true;
  console.log("🔥 [DB] Fetching Products from Firebase...");

  fetchPromise = (async () => {
    try {
      const snapshot = await getProductsCol().get();
      let products = [];

      if (snapshot.empty) {
        console.log("No products in DB, generating...");
        products = generateProducts(50);
      } else {
        products = snapshot.docs.map(doc => doc.data());
      }

      // Update Cache
      productCache = { data: products, timestamp: Date.now() };
      console.log("✅ [DB] Cache Updated");
      return products;

    } catch (error: any) {
      console.error("Firebase Error (getAllProducts):", error.message || error);

      // Fallback Logic
      if (error.code === 8 || error.message?.includes('Quota exceeded')) {
        console.warn("⚠️ Quota Exceeded.");

        if (productCache) {
          console.log("⚠️ Serving STALE Cache due to Quota Error");
          return productCache.data;
        }

        console.warn("⚠️ Falling back to Mock Data.");
        const mockData = generateProducts(50);
        productCache = { data: mockData, timestamp: Date.now() };
        return mockData;
      }
      throw error;
    } finally {
      isFetching = false;
      fetchPromise = null;
    }
  })();

  return fetchPromise;
};

export const getAllProducts = async (): Promise<any[]> => {
  const now = Date.now();

  // 1. Cache-First (Stale-While-Revalidate)
  if (productCache) {
    // If cache is expired, trigger background refresh
    if (now - productCache.timestamp > CACHE_DURATION) {
      if (!isFetching) {
        console.log("⚠️ [CACHE EXPIRED] Serving Stale + Triggering Background Refresh");
        refreshProducts().catch(e => console.error("Background Refresh Failed", e));
      }
    } else {
      console.log("✅ [CACHE HIT] Serving Memory Cache");
    }
    return productCache.data;
  }

  // 2. No Cache - Deduplicated Blocking Fetch
  if (isFetching && fetchPromise) {
    console.log("⏳ [CACHE MISS] Waiting for ongoing fetch...");
    return fetchPromise;
  }

  console.log("🔥 [CACHE MISS] Blocking Fetch...");
  return refreshProducts();
};

export const addProductToDB = async (product: any) => {
  await getProductsCol().doc(product.id).set(product);
  productCache = null; // Invalidate Cache
  console.log("🔄 [CACHE INVALIDATED] New Product Added");
};

export const updateProductInDB = async (id: string, updates: any) => {
  await getProductsCol().doc(id).update(updates);
  productCache = null; // Invalidate Cache
  console.log("🔄 [CACHE INVALIDATED] Product Updated");
};

export const deleteProductFromDB = async (id: string) => {
  await getProductsCol().doc(id).delete();
  productCache = null; // Invalidate Cache
  console.log("🔄 [CACHE INVALIDATED] Product Deleted");
};

export const reduceProductStock = async (items: Order['items']) => {
  try {
    const batch = db.batch();
    let hasUpdates = false;

    for (const item of items) {
      if (!item.id) continue;

      const productRef = getProductsCol().doc(item.id);
      batch.update(productRef, {
        stock: admin.firestore.FieldValue.increment(-item.quantity)
      });
      hasUpdates = true;
    }

    if (hasUpdates) {
      await batch.commit();
      productCache = null;
      console.log("📉 [Stock] Reduced stock for ordered items");

      // Check for Out of Stock and Notify Admin
      try {
        const { sendAdminStockNotification } = await import('./notificationService.js');
        for (const item of items) {
          if (!item.id) continue;
          const productDoc = await getProductsCol().doc(item.id).get();
          const productData = productDoc.data();

          if (productData && productData.stock <= 0) {
            console.log(`⚠️ Product ${item.id} is out of stock. Notifying admins...`);
            await sendAdminStockNotification(productData.name || 'Unknown Product', item.id);
          }
        }
      } catch (notifError) {
        console.error("Failed to send stock notifications:", notifError);
      }
    }
  } catch (error) {
    console.error("❌ [Stock] Failed to reduce stock:", error);
    // Non-blocking error? Or should we throw?
    // If stock reduction fails, order is still placed. Ideally we should alert admin.
  }
};


// --- CONTENT ---

export const getHomeCategories = async (): Promise<HomeCategory[]> => {
  if (categoriesCache.isValid()) {
    return categoriesCache.get()!.data;
  }

  const doc = await getContentCol().doc('home_categories').get();
  let categories: HomeCategory[];

  if (!doc.exists) {
    // Return default structure if not exists
    categories = [
      { id: 'specs_men', title: "Men's Eyeglasses", image: '', link: '/shop?category=eyeglasses&gender=men', active: true },
      { id: 'specs_women', title: "Women's Eyeglasses", image: '', link: '/shop?category=eyeglasses&gender=women', active: true },
      { id: 'specs_kids', title: "Kids' Eyeglasses", image: '', link: '/shop?category=eyeglasses&gender=kids', active: true },
      { id: 'specs_unisex', title: "Unisex Eyeglasses", image: '', link: '/shop?category=eyeglasses&gender=unisex', active: true },
      { id: 'sun_men', title: "Men's Sunglasses", image: '', link: '/shop?category=sunglasses&gender=men', active: true },
      { id: 'sun_women', title: "Women's Sunglasses", image: '', link: '/shop?category=sunglasses&gender=women', active: true },
      { id: 'sun_kids', title: "Kids' Sunglasses", image: '', link: '/shop?category=sunglasses&gender=kids', active: true },
      { id: 'sun_unisex', title: "Unisex Sunglasses", image: '', link: '/shop?category=sunglasses&gender=unisex', active: true },
      { id: 'contacts', title: "Contact Lenses", image: '', link: '/shop?category=contact-lenses', active: true },
    ];
  } else {
    categories = (doc.data()?.categories || []) as HomeCategory[];
  }

  categoriesCache.set(categories);
  return categories;
};

export const updateHomeCategories = async (categories: HomeCategory[]) => {
  await getContentCol().doc('home_categories').set({ categories }, { merge: true });
  categoriesCache.clear();
};

// --- USERS ---

export const getAllUsers = async (): Promise<User[]> => {
  if (usersCache.isValid()) {
    return usersCache.get()!.data;
  }

  const snapshot = await getUsersCol().get();
  const users = snapshot.docs.map(doc => {
    const data = doc.data();
    return {
      id: doc.id,
      name: data.name || 'Unknown',
      email: data.email || '',
      role: data.role || 'user',
      isDisabled: data.isDisabled || false,
      lastLogin: data.lastLogin,
      dob: data.dob,
      anniversary: data.anniversary
    } as User & { isDisabled: boolean, lastLogin?: string };
  });

  usersCache.set(users);
  return users;
};

export const updateUserStatus = async (uid: string, updates: { isDisabled?: boolean, role?: 'user' | 'admin' }) => {
  await getUsersCol().doc(uid).update(updates);
  usersCache.clear();
};

export const updateUser = async (uid: string, updates: Record<string, any>) => {
  await getUsersCol().doc(uid).update(updates);
  usersCache.clear();
};

export const getUserByEmail = async (email: string): Promise<User | null> => {
  // Try to find in cache first
  const allUsers = await getAllUsers();
  return allUsers.find(u => u.email === email) || null;
};


// --- SYSTEM & GOVERNANCE ---

export interface SystemConfig {
  maintenanceMode: boolean;
  allowCheckout: boolean;
  aiEnabled: boolean;
  bannerMessage: string;
  gstEnabled: boolean;
  emailAutomation?: {
    enabled: boolean;
    birthdayEnabled: boolean;

    anniversaryEnabled: boolean;
    coupons?: {
      birthdayDiscount: number;
      anniversaryDiscount: number;
      validityDays: number;
    }
  };
}

export const getSystemSettings = async (): Promise<SystemConfig> => {
  if (systemSettingsCache.isValid()) {
    return systemSettingsCache.get()!.data;
  }

  const doc = await getSystemCol().doc('config').get();
  let settings: SystemConfig;

  if (!doc.exists) {
    settings = {
      maintenanceMode: false,
      allowCheckout: true,
      aiEnabled: true,
      bannerMessage: '',
      gstEnabled: true,
      emailAutomation: {
        enabled: true,
        birthdayEnabled: true,
        anniversaryEnabled: true,
        coupons: {
          birthdayDiscount: 15,
          anniversaryDiscount: 10,
          validityDays: 14
        }
      }
    };
  } else {
    settings = doc.data() as SystemConfig;
  }

  systemSettingsCache.set(settings);
  return settings;
};

export const updateSystemSettings = async (settings: Partial<SystemConfig>) => {
  await getSystemCol().doc('config').set(settings, { merge: true });
  systemSettingsCache.clear();
};

// --- APPROVALS ---

export const createApprovalRequest = async (req: Omit<ApprovalRequest, 'id' | 'status' | 'createdAt'>) => {
  const newReq = {
    ...req,
    status: 'PENDING',
    createdAt: new Date().toISOString()
  };
  const ref = await getApprovalsCol().add(newReq);
  return { id: ref.id, ...newReq };
};

export const getPendingApprovals = async () => {
  const snapshot = await getApprovalsCol().where('status', '==', 'PENDING').orderBy('createdAt', 'desc').get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ApprovalRequest));
};

export const updateApprovalStatus = async (
  id: string,
  status: 'APPROVED' | 'REJECTED',
  approver: { id: string, name: string },
  reason?: string
) => {
  await getApprovalsCol().doc(id).update({
    status,
    approverId: approver.id,
    approverName: approver.name,
    rejectionReason: reason || null,
    updatedAt: new Date().toISOString()
  });
};

export const getApprovalById = async (id: string) => {
  const doc = await getApprovalsCol().doc(id).get();
  return doc.exists ? ({ id: doc.id, ...doc.data() } as ApprovalRequest) : null;
};

// --- AUDIT ---

export const logAdminAction = async (adminId: string, action: string, details: string) => {
  await getAuditCol().add({
    adminId,
    action,
    details,
    timestamp: new Date().toISOString()
  });
};

export const getAuditLogs = async () => {
  const snapshot = await getAuditCol().orderBy('timestamp', 'desc').limit(100).get();
  return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
};

// --- ANALYTICS ---

export const createRefundRecord = async (refundData: any) => {
  await getRefundsCol().doc(refundData.refundId).set({
    ...refundData,
    createdAt: new Date().toISOString()
  });
};

export const updateAnalytics = async (amount: number, method: 'ONLINE' | 'COD') => {
  const today = new Date().toISOString().split('T')[0];
  const analyticsRef = getAnalyticsCol().doc(today);

  try {
    await db.runTransaction(async (t) => {
      const doc = await t.get(analyticsRef);
      if (!doc.exists) {
        t.set(analyticsRef, {
          date: today,
          totalRevenue: amount,
          totalOrders: 1,
          codOrders: method === 'COD' ? 1 : 0,
          onlinePayments: method === 'ONLINE' ? 1 : 0,
          refundsCount: 0
        });
      } else {
        const data = doc.data();
        t.update(analyticsRef, {
          totalRevenue: (data?.totalRevenue || 0) + amount,
          totalOrders: (data?.totalOrders || 0) + 1,
          codOrders: (data?.codOrders || 0) + (method === 'COD' ? 1 : 0),
          onlinePayments: (data?.onlinePayments || 0) + (method === 'ONLINE' ? 1 : 0)
        });
      }
    });
  } catch (e) {
    console.error("Analytics Update Failed", e);
  }
};

export const getAnalyticsData = async () => {
  const snapshot = await getAnalyticsCol().get();
  let totalRevenue = 0;
  let totalOrders = 0;
  let codOrders = 0;
  let onlinePayments = 0;

  snapshot.forEach(doc => {
    const d = doc.data();
    totalRevenue += d.totalRevenue;
    totalOrders += d.totalOrders;
    codOrders += d.codOrders;
    onlinePayments += d.onlinePayments;
  });

  return {
    totalRevenue,
    totalOrders,
    paymentSplit: {
      cod: codOrders,
      online: onlinePayments
    }
  };
};

// --- WISHLIST ---

export const getUserWishlist = async (uid: string): Promise<string[]> => {
  if (wishlistCache.isValid(uid)) {
    return wishlistCache.get(uid)!.data;
  }

  const doc = await getWishlistCol().doc(uid).get();
  if (!doc.exists) return [];
  const data = doc.data() as any;
  const items = Array.isArray(data.productIds) ? data.productIds as string[] : [];

  wishlistCache.set(uid, items);
  return items;
};

export const setUserWishlist = async (uid: string, productIds: string[]) => {
  await getWishlistCol().doc(uid).set({
    userId: uid,
    productIds,
    updatedAt: new Date().toISOString()
  });
  wishlistCache.delete(uid); // Invalidate specific user
};

// --- REVIEWS ---

export const getProductReviews = async (productId: string): Promise<Review[]> => {
  if (reviewsCache.isValid(productId)) {
    return reviewsCache.get(productId)!.data;
  }

  const snapshot = await getReviewsCol().where('productId', '==', productId).get();
  if (snapshot.empty) return [];
  const reviews = snapshot.docs.map(doc => {
    const data = doc.data() as Omit<Review, 'id'>;
    return { id: doc.id, ...data };
  });

  reviewsCache.set(productId, reviews);
  return reviews;
};

export const upsertReview = async (
  productId: string,
  userId: string,
  userName: string,
  rating: number,
  comment: string,
  verifiedPurchase: boolean
): Promise<Review> => {
  const col = getReviewsCol();
  const snapshot = await col.where('productId', '==', productId).get();
  const existing = snapshot.docs.find(doc => {
    const data = doc.data() as any;
    return data.userId === userId;
  });

  const now = new Date().toISOString();
  let result: Review;

  if (existing) {
    const updated: Omit<Review, 'id'> = {
      ...(existing.data() as any),
      rating,
      comment,
      verifiedPurchase: verifiedPurchase || !!(existing.data() as any).verifiedPurchase,
      updatedAt: now
    };
    await col.doc(existing.id).set(updated);
    result = { id: existing.id, ...updated };
  } else {
    const payload: Omit<Review, 'id'> = {
      productId,
      userId,
      userName,
      rating,
      comment,
      verifiedPurchase,
      createdAt: now,
      updatedAt: now
    };

    const ref = await col.add(payload);
    result = { id: ref.id, ...payload };
  }

  reviewsCache.delete(productId); // Invalidate cache for this product
  return result;
};

// --- COUPONS ---

export const getAllCoupons = async (): Promise<Coupon[]> => {
  if (couponsCache.isValid()) {
    return couponsCache.get()!.data;
  }

  const snapshot = await getCouponsCol().get();
  const coupons = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Coupon));

  couponsCache.set(coupons);
  return coupons;
};

export const createCouponInDB = async (coupon: Omit<Coupon, 'id'>) => {
  const ref = await getCouponsCol().add(coupon);
  couponsCache.clear();
  return { id: ref.id, ...coupon };
};

export const deleteCouponFromDB = async (id: string) => {
  await getCouponsCol().doc(id).delete();
  couponsCache.clear();
};

export const getCouponByCode = async (code: string): Promise<Coupon | null> => {
  const snapshot = await getCouponsCol().where('code', '==', code).limit(1).get();
  if (snapshot.empty) return null;
  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() } as Coupon;
};

export const updateCouponUsage = async (id: string) => {
  const ref = getCouponsCol().doc(id);
  const doc = await ref.get();
  if (!doc.exists) return;
  const data = doc.data();
  await ref.update({ usageCount: (data?.usageCount || 0) + 1 });
};
