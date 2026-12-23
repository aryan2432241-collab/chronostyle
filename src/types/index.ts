
// Shared Types

export interface Product {
  id: string;
  name: string;
  price: number;
  category: 'men' | 'women' | 'kids' | 'unisex';
  type: 'luxury-watches' | 'analog-watches' | 'digital-watches';
  shape: 'round' | 'square' | 'rectangle' | 'tonneau' | 'cushion' | 'octagonal' | 'oval' | 'none';
  rating: number;
  image: string;
  images?: string[];
  description: string;
  colors: string[];
  stock: number;
  brand?: string;
  size?: string;
  reviews?: number;
}

// Watch Customization / Care Package Types (retains legacy field names for backend compatibility)

export interface LensFeature {
  id: string;
  name: string;
  description?: string;
}

export interface LensPackage {
  id: string;
  name: string;
  price: number;
  description: string;
  features: string[]; // List of feature IDs or names
  recommendedFor?: string;
  isBestSeller?: boolean;
}

export interface VisionType {
  id: 'strap_upgrade' | 'warranty_care' | 'gift_edition' | 'standard_box';
  name: string;
  description: string;
  packages: LensPackage[];
}

// Retain legacy LensOption for backward compatibility if needed, but we will migrate away
export interface LensOption {
  id: string;
  name: string;
  price: number;
  description: string;
}

export interface ManualPrescription {
  rightEye: {
    sph: string;
    cyl?: string;
    axis?: string;
    add?: string;
  };
  leftEye: {
    sph: string;
    cyl?: string;
    axis?: string;
    add?: string;
  };
  pd?: string;
}

export interface HomeCategory {
  id: string;
  title: string;
  image: string;
  link: string;
  active: boolean;
}

// Separate CartItem (Frontend state) vs OrderItem (Backend persistence)
export interface CartItem extends Product {
  quantity: number;
  selectedLens?: LensOption; // Legacy / Simple Power
  selectedLensPackage?: LensPackage; // New Hierarchical Lens
  // File object cannot be sent to backend directly via JSON, so we handle it separately in upload logic
  prescriptionFile?: File | null;
  manualPrescription?: ManualPrescription | null;
}

export interface User {
  id: string;
  name: string;
  email: string;
  photoURL?: string;
  role: 'user' | 'admin';
  isDisabled?: boolean;
  lastLogin?: string;
  isAnonymous?: boolean;
  age?: string;
  gender?: string;
  dob?: string;
  anniversary?: string;
  lastBirthdayWishYear?: number;
  lastAnniversaryWishYear?: number;
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  isDefault?: boolean;
}

export interface TaxBreakdown {
  taxableAmount: number;
  gstAmount: number;
  totalAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  isInterState: boolean;
  rate: number;
}

export interface Order {
  id: string;
  invoiceNumber?: string;
  razorpayOrderId?: string;
  paymentId?: string;
  userId: string;
  // Basic user info snapshot for the order
  user: {
    name: string;
    email: string;
    phone?: string;
    address?: string;
    city?: string;
    state?: string;
    zip?: string;
  };
  items: CartItem[]; // In DB this might be strict object, but for now we share structure
  total: number;
  taxBreakdown?: TaxBreakdown;
  currency: string;
  paymentMethod: 'ONLINE' | 'COD';
  status: 'pending' | 'cod_pending' | 'processing' | 'paid' | 'failed' | 'refunded' | 'shipped' | 'delivered' | 'cancelled';

  refundStatus?: 'NONE' | 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'REFUNDED' | 'FAILED';
  refundReason?: string;
  refundDate?: string;
  failureReason?: string;

  date: string;
}

export interface FilterState {
  category: string;
  priceRange: [number, number];
  shape: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SystemSettings {
  maintenanceMode: boolean;
  allowCheckout: boolean;
  aiEnabled: boolean;
  gstEnabled: boolean;
  bannerMessage: string;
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

export interface Coupon {
  id: string;
  code: string;
  type: 'fixed' | 'percentage';
  value: number;
  minOrderValue: number;
  maxDiscount?: number;
  isActive: boolean;
  usageCount: number;
  maxUsage?: number;
  createdAt: string;
  expiresAt?: string;
  userId?: string; // For automated specific user coupons
}
