import { DEFAULT_WATCH_PRODUCTS } from '../constants';

/**
 * Pure client-side AI Watch Stylist — recommends watches from our 50-watch catalog
 * with zero backend calls required.
 */
export const getStylistRecommendation = async (userQuery: string): Promise<string> => {
  const q = userQuery.toLowerCase();
  const matches = DEFAULT_WATCH_PRODUCTS.filter(p => {
    if (q.includes('luxury') || q.includes('automatic') || q.includes('tourbillon') || q.includes('gold')) {
      return p.type === 'luxury-watches';
    }
    if (q.includes('digital') || q.includes('sport') || q.includes('led') || q.includes('waterproof') || q.includes('runner')) {
      return p.type === 'digital-watches';
    }
    if (q.includes('analog') || q.includes('leather') || q.includes('classic') || q.includes('minimalist')) {
      return p.type === 'analog-watches';
    }
    if (q.includes('women') || q.includes('gift for her') || q.includes('diamond') || q.includes('rose')) {
      return p.category === 'women';
    }
    if (q.includes('kid') || q.includes('child')) {
      return p.category === 'kids';
    }
    if (q.includes('men') || q.includes('formal') || q.includes('office')) {
      return p.category === 'men';
    }
    return false;
  });

  if (matches.length > 0) {
    const picks = matches.slice(0, 3)
      .map(p => `${p.name} (₹${p.price.toLocaleString('en-IN')})`)
      .join(', ');
    return `Great choice! Based on your style, I recommend: ${picks}. Browse our Shop to compare case shapes, dimensions, and strap upgrades.`;
  }

  return "I'd love to help you find the right timepiece! Try asking about 'luxury automatic', 'minimalist analog', 'waterproof digital', 'women's watches', or 'kids watches'. You can also use code CHRONO10 at checkout for 10% off.";
};

export const getEyeTestAnalysis = async (_results: any): Promise<string> => {
  return 'Explore our luxury, analog, and digital watch collections to find your perfect fit.';
};
