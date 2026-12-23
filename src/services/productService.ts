import { Product } from '../types';
import { localGetProducts, localGetProduct } from './localStore';

const sanitizeProducts = (raw: Product[]): Product[] => {
  return raw
    .map(p => {
      const idSum = p.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      const sizes = ['small', 'medium', 'large'];

      return {
        ...p,
        price: Number(p.price),
        stock: Number(p.stock),
        rating: p.rating ? Number(p.rating) : 4.5,
        size: p.size || sizes[idSum % sizes.length],
        brand: p.brand || 'ChronoStyle',
        reviews: p.reviews || (idSum % 50) + 10,
      };
    })
    .filter(p => p && p.id && p.name && p.price !== undefined && p.price !== null);
};

export const fetchProductsWithCache = async (_forceRefresh = false): Promise<Product[]> => {
  return sanitizeProducts(localGetProducts());
};

export const fetchProductByIdWithFallback = async (id: string): Promise<Product | null> => {
  const product = localGetProduct(id);
  if (!product) return null;
  return sanitizeProducts([product])[0] || null;
};
