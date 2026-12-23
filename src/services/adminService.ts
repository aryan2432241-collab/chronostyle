import { Product, Order, User, Coupon } from '../types';
import {
  localGetCoupons,
  localCreateCoupon,
  localDeleteCoupon,
  localGetProducts,
  localAddProduct,
  localUpdateProduct,
  localDeleteProduct,
  localGetAllOrders,
  localUpdateOrderStatus,
  localGetAllUsers,
  localModifyUser,
  localGetDashboardStats,
} from './localStore';

// --- COUPON SERVICES ---
export const getAdminCoupons = async (): Promise<Coupon[]> => localGetCoupons();

export const createCoupon = async (coupon: Partial<Coupon>) => localCreateCoupon(coupon);

export const deleteCoupon = async (id: string) => {
  localDeleteCoupon(id);
  return true;
};

// --- PRODUCT SERVICES ---
export const getAdminProducts = async (): Promise<Product[]> => localGetProducts();

export const addProduct = async (product: Omit<Product, 'id'>) => localAddProduct(product);

export const updateProduct = async (id: string, updates: Partial<Product>) => localUpdateProduct(id, updates);

export const deleteProduct = async (id: string) => localDeleteProduct(id);

// --- ORDER SERVICES ---
export const getAdminOrders = async (): Promise<Order[]> => localGetAllOrders();

export const updateOrderStatus = async (id: string, status: Order['status']) =>
  localUpdateOrderStatus(id, status);

// --- USER SERVICES ---
export const getAdminUsers = async (): Promise<User[]> => localGetAllUsers();

export const updateUser = async (id: string, updates: Partial<User>) => {
  return { id, ...updates };
};

export const deleteUser = async (id: string) => {
  localModifyUser(id, 'disable');
  return true;
};

export const toggleUserStatus = async (id: string) => {
  const user = localGetAllUsers().find(u => u.id === id);
  localModifyUser(id, user?.isDisabled ? 'enable' : 'disable');
  return true;
};

// --- STATS SERVICE ---
export const getDashboardStats = async () => localGetDashboardStats();
