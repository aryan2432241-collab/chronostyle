import { api, endpoints } from './api';
import { Product } from '../types';

const CACHE_KEY = 'optistyle_products_cache';
const CACHE_DURATION = 10 * 60 * 1000; // 10 minutes

interface CachedData {
  products: Product[];
  timestamp: number;
}

// In-memory fallback if localStorage fails or is disabled
let memoryCache: CachedData | null = null;

const fetchAndCache = async (): Promise<Product[]> => {
  try {
    const response = await api.get(endpoints.products);
    let products = response.data as Product[];
    
    // Sanitize and filter products
    products = products
        .map(p => {
            // Deterministic mock generation based on ID
            const idSum = p.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
            const sizes = ['small', 'medium', 'large'];
            
            return {
                ...p,
                price: Number(p.price),
                stock: Number(p.stock),
                rating: p.rating ? Number(p.rating) : 0,
                // Ensure properties for filters exist (Deterministic Mock if missing)
                size: p.size || sizes[idSum % sizes.length], 
                brand: p.brand || 'OptiStyle',
                reviews: p.reviews || (idSum % 50) + 1
            };
        })
        .filter(p => p && p.id && p.name && (p.price !== undefined && p.price !== null));

    const now = Date.now();
    
    const cacheData = { products, timestamp: now };
    
    // Update Caches
    memoryCache = cacheData;
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
    } catch (e) {
      console.warn("Failed to save to localStorage", e);
    }
    
    console.log(`✅ [CLIENT] Cache Updated from API (${products.length} items)`);
    return products;
  } catch (error) {
    console.error("Failed to fetch products", error);
    throw error;
  }
};

export const fetchProductsWithCache = async (forceRefresh = false): Promise<Product[]> => {
  const now = Date.now();

  // 1. Check LocalStorage / Memory Cache
  if (!forceRefresh) {
    let cached: CachedData | null = null;
    
    try {
      const stored = localStorage.getItem(CACHE_KEY);
      if (stored) {
        cached = JSON.parse(stored);
      }
    } catch (e) {
      // Fallback to memory cache if localStorage fails
      if (memoryCache) {
         cached = memoryCache;
      }
    }

    if (cached) {
       // Stale-While-Revalidate
       if (now - cached.timestamp > CACHE_DURATION) {
          console.log("⚠️ [CLIENT CACHE EXPIRED] Serving Stale + Background Refresh");
          // Trigger background fetch (fire and forget)
          fetchAndCache().catch(e => console.error("Background fetch failed", e));
       } else {
          console.log("✅ [CLIENT CACHE HIT] Serving immediately");
       }
       return cached.products;
    }
  }

  // 2. Blocking Fetch (if no cache)
  console.log("🔥 [CLIENT CACHE MISS] Blocking Fetch");
  try {
    return await fetchAndCache();
  } catch (error) {
    // 3. Offline Fallback (Serve Expired Cache if fetch fails)
    try {
      const stored = localStorage.getItem(CACHE_KEY);
      if (stored) {
        console.warn("⚠️ Network Error. Serving EXPIRED Cache.");
        return JSON.parse(stored).products;
      }
    } catch (e) { /* ignore */ }
    
    throw error;
  }
};
