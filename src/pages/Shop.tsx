
import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { SlidersHorizontal, Heart, ShoppingBag, Eye } from 'lucide-react';
import { PageTransition, staggerContainer, staggerItem } from '../components/PageTransition';
import { motion, AnimatePresence } from 'framer-motion';
import { Skeleton } from '../components/Skeleton';
import { Product } from '../types';
import { api, endpoints, getWishlist, toggleWishlist } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { LENS_OPTIONS } from '../constants';
import { fetchProductsWithCache } from '../services/productService';

export const Shop: React.FC = () => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // URL Parameter Handling Logic
  // The Home page links use format: /shop?category=eyeglasses&gender=men
  // Where 'category' param -> Product Type
  // And 'gender' param -> Product Category
  
  const categoryParam = searchParams.get('category');
  const genderParam = searchParams.get('gender');
  const typeParam = searchParams.get('type');
  
  // Determine initial states based on URL params
  const getInitialCategory = () => {
    if (genderParam) return genderParam;
    // If category param is actually a gender (legacy/direct link support)
    if (categoryParam && ['men', 'women', 'kids', 'unisex'].includes(categoryParam.toLowerCase())) {
      return categoryParam;
    }
    return 'all';
  };

  const getInitialType = () => {
    if (typeParam) return typeParam;
    // If category param is a product type (standard Home page link format)
    if (categoryParam && ['eyeglasses', 'sunglasses', 'contact-lenses', 'computer-glasses'].includes(categoryParam.toLowerCase())) {
      return categoryParam;
    }
    return 'all';
  };

  const [selectedCategory, setSelectedCategory] = useState<string>(getInitialCategory());
  const [selectedType, setSelectedType] = useState<string>(getInitialType());
  const [priceRange, setPriceRange] = useState<[number, number]>([0, Infinity]);
  const [selectedShape, setSelectedShape] = useState<string>('all');
  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [sortOption, setSortOption] = useState<'featured' | 'priceAsc' | 'priceDesc'>('featured');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    setSelectedCategory(getInitialCategory());
    setSelectedType(getInitialType());
  }, [categoryParam, genderParam, typeParam]);

   useEffect(() => {
     const title = 'Shop Eyeglasses & Sunglasses Online | OptiStyle India';
     const description =
       'Browse OptiStyle eyeglasses, sunglasses and computer glasses. Filter by shape, price and category to find your perfect frame.';
     const url = 'https://optistyle.com/shop';

     document.title = title;

     const upsertMetaTag = (key: 'name' | 'property', value: string, content: string) => {
       let element = document.head.querySelector(`meta[${key}="${value}"]`) as HTMLMetaElement | null;
       if (!element) {
         element = document.createElement('meta');
         element.setAttribute(key, value);
         document.head.appendChild(element);
       }
       element.setAttribute('content', content);
     };

     upsertMetaTag('name', 'description', description);
     upsertMetaTag('property', 'og:title', title);
     upsertMetaTag('property', 'og:description', description);
     upsertMetaTag('property', 'og:type', 'website');
     upsertMetaTag('property', 'og:url', url);
     upsertMetaTag('name', 'twitter:title', title);
     upsertMetaTag('name', 'twitter:description', description);

     const canonicalSelector = 'link[rel="canonical"]';
     let canonical = document.head.querySelector(canonicalSelector) as HTMLLinkElement | null;
     if (!canonical) {
       canonical = document.createElement('link');
       canonical.setAttribute('rel', 'canonical');
       document.head.appendChild(canonical);
     }
     canonical.setAttribute('href', url);
   }, []);

  useEffect(() => {
    let isMounted = true;

    const fetchProducts = async () => {
      if (isMounted) {
        setLoading(true);
      }

      try {
        const data = await fetchProductsWithCache();
        if (!isMounted) return;
        setProducts(data || []);
      } catch (error) {
        if (!isMounted) return;
        setProducts([]);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!user) {
      setWishlistIds([]);
      return;
    }
    let active = true;
    const loadWishlist = async () => {
      setWishlistLoading(true);
      try {
        const items = await getWishlist();
        if (!active) return;
        setWishlistIds(items.map(p => p.id));
      } catch {
        if (active) {
          setWishlistIds([]);
        }
      } finally {
        if (active) {
          setWishlistLoading(false);
        }
      }
    };
    loadWishlist();
    return () => {
      active = false;
    };
  }, [user]);

  const filteredProducts = useMemo(() => {
    // Initial cleanup of potential bad data
    const validProducts = products.filter(p => p && p.id && p.name && (p.price !== undefined));

    const base = validProducts.filter(p => {
      // Normalize Category (Gender)
      const normalizedSelectedCategory = selectedCategory.toLowerCase();
      const normalizedProductCategory = (p.category || '').toLowerCase();
      const catMatch = normalizedSelectedCategory === 'all' || normalizedProductCategory === normalizedSelectedCategory;
      
      // Normalize Type
      const normalizedSelectedType = selectedType.toLowerCase();
      const normalizedProductType = (p.type || '').toLowerCase();
      const typeMatch = normalizedSelectedType === 'all' || normalizedProductType === normalizedSelectedType;
      
      // Robust Price Check
      const rawPrice = p.price?.toString().replace(/[^0-9.]/g, '') || '0';
      const price = Number(rawPrice);
      const priceMatch = price >= priceRange[0] && price <= priceRange[1];
      
      // Normalize Shape
      const normalizedSelectedShape = selectedShape.toLowerCase();
      const normalizedProductShape = (p.shape || '').toLowerCase();
      // Contact lenses don't have shapes, so ignore shape filter if contact lenses are selected
      const shapeMatch = normalizedSelectedType === 'contact-lenses' 
        ? true 
        : normalizedSelectedShape === 'all' || normalizedProductShape === normalizedSelectedShape;
        
      return catMatch && typeMatch && priceMatch && shapeMatch;
    });

    if (sortOption === 'priceAsc') {
      return [...base].sort((a, b) => {
         const priceA = Number(a.price?.toString().replace(/[^0-9.]/g, '') || '0');
         const priceB = Number(b.price?.toString().replace(/[^0-9.]/g, '') || '0');
         return priceA - priceB;
      });
    }
    if (sortOption === 'priceDesc') {
      return [...base].sort((a, b) => {
         const priceA = Number(a.price?.toString().replace(/[^0-9.]/g, '') || '0');
         const priceB = Number(b.price?.toString().replace(/[^0-9.]/g, '') || '0');
         return priceB - priceA;
      });
    }
    return base;
  }, [products, selectedCategory, selectedType, priceRange, selectedShape, sortOption]);

  const compareProducts = useMemo(
    () => products.filter(p => compareIds.includes(p.id)),
    [products, compareIds]
  );

  const toggleCompare = (id: string) => {
    setCompareIds(prev => {
      if (prev.includes(id)) {
        return prev.filter(pid => pid !== id);
      }
      const updated = [id, ...prev];
      return updated.slice(0, 4);
    });
  };

  const handleToggleWishlist = async (
    e: React.MouseEvent,
    id: string
  ) => {
    e.preventDefault();
    if (!user) return;
    try {
      const result = await toggleWishlist(id);
      setWishlistIds(result.productIds);
    } catch {
    }
  };

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row gap-12">
        {/* Sidebar Filters */}
        <div className="w-full md:w-64 shrink-0 space-y-8">
            {/* Product Type */}
            <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-4">Product Type</h3>
                <div className="space-y-2">
                    {['all', 'eyeglasses', 'sunglasses', 'contact-lenses', 'computer-glasses'].map(type => (
                        <label key={type} className="flex items-center gap-2 cursor-pointer group">
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${selectedType === type ? 'border-brand-600 bg-brand-600' : 'border-slate-300 dark:border-slate-600 group-hover:border-brand-400'}`}>
                                {selectedType === type && <div className="w-2 h-2 rounded-full bg-white" />}
                            </div>
                            <input 
                                type="radio" 
                                name="type" 
                                className="hidden" 
                                checked={selectedType === type} 
                                onChange={() => setSelectedType(type)} 
                            />
                            <span className={`text-sm capitalize ${selectedType === type ? 'font-semibold text-brand-600 dark:text-brand-400' : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200'}`}>
                                {type.replace('-', ' ')}
                            </span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Price Range */}
            <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-4">Price Range</h3>
                <div className="space-y-2">
                    {[
                        { label: 'All Prices', value: [0, Infinity] },
                        { label: 'Under ₹1000', value: [0, 1000] },
                        { label: '₹1000 - ₹3000', value: [1000, 3000] },
                        { label: '₹3000 - ₹5000', value: [3000, 5000] },
                        { label: 'Above ₹5000', value: [5000, Infinity] }
                    ].map((range, idx) => (
                         <label key={idx} className="flex items-center gap-2 cursor-pointer group">
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${
                                priceRange[0] === range.value[0] && priceRange[1] === range.value[1] 
                                ? 'border-brand-600 bg-brand-600' 
                                : 'border-slate-300 dark:border-slate-600 group-hover:border-brand-400'
                            }`}>
                                {priceRange[0] === range.value[0] && priceRange[1] === range.value[1] && <div className="w-2 h-2 rounded-full bg-white" />}
                            </div>
                            <input 
                                type="radio" 
                                name="price" 
                                className="hidden" 
                                checked={priceRange[0] === range.value[0] && priceRange[1] === range.value[1]} 
                                onChange={() => setPriceRange(range.value as [number, number])} 
                            />
                            <span className={`text-sm ${
                                priceRange[0] === range.value[0] && priceRange[1] === range.value[1]
                                ? 'font-semibold text-brand-600 dark:text-brand-400' 
                                : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200'
                            }`}>
                                {range.label}
                            </span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Shape */}
            <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-4">Frame Shape</h3>
                <div className="flex flex-wrap gap-2">
                    {['all', 'rectangle', 'round', 'cat-eye', 'aviator', 'square'].map(shape => (
                        <button
                            key={shape}
                            onClick={() => setSelectedShape(shape)}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                                selectedShape === shape
                                ? 'bg-brand-600 border-brand-600 text-white'
                                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-brand-300 dark:hover:border-brand-700'
                            }`}
                        >
                            <span className="capitalize">{shape.replace('-', ' ')}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="flex justify-between items-center mb-6 gap-3">
            <div className="text-slate-500 dark:text-slate-400 text-sm font-medium">
              {loading ? (
                <Skeleton className="h-4 w-24" />
              ) : (
                <p>{`${filteredProducts.length} styles found`}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              <select
                className="bg-transparent text-sm border-none focus:ring-0 text-slate-700 dark:text-slate-200 font-medium cursor-pointer"
                value={sortOption}
                onChange={e => {
                  const value = e.target.value as 'featured' | 'priceAsc' | 'priceDesc';
                  setSortOption(value);
                }}
              >
                <option value="featured" className="dark:bg-slate-800">Sort by: Featured</option>
                <option value="priceAsc" className="dark:bg-slate-800">Price: Low to High</option>
                <option value="priceDesc" className="dark:bg-slate-800">Price: High to Low</option>
              </select>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {loading ? (
              <div 
                key="loader"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
              >
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-700 p-0">
                    <Skeleton className="aspect-square w-full rounded-none" />
                    <div className="p-4 space-y-3">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                      <div className="flex items-center gap-2 mt-4">
                         <Skeleton className="h-5 w-16" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <motion.div 
                key="grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8"
              >
                {filteredProducts.map((product) => (
                  <div key={product.id}>
                    <Link to={`/product/${product.id}`} className="group block h-full">
                      <div className="bg-white dark:bg-slate-800 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-700 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 h-full flex flex-col">
                        <div className="aspect-square bg-slate-50 dark:bg-slate-700 relative overflow-hidden">
                          <img 
                            src={product.image || 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?q=80&w=800&auto=format&fit=crop'} 
                            alt={product.name || 'Product'}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?q=80&w=800&auto=format&fit=crop';
                            }}
                          />
                          <button
                            type="button"
                            onClick={e => handleToggleWishlist(e, product.id)}
                            disabled={!user || wishlistLoading}
                            className={`absolute top-2 right-2 p-1.5 md:top-3 md:right-3 md:p-2 rounded-full border bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm shadow-sm transition-colors ${
                              wishlistIds.includes(product.id)
                                ? 'border-red-500 text-red-500'
                                : 'border-slate-200 dark:border-slate-600 text-slate-400 dark:text-slate-400 hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400'
                            } ${!user ? 'opacity-60 cursor-not-allowed' : ''}`}
                          >
                            <Heart
                              className={`w-3.5 h-3.5 md:w-4 md:h-4 ${
                                wishlistIds.includes(product.id) ? 'fill-current' : ''
                              }`}
                            />
                          </button>
                        </div>
                        <div className="p-3 md:p-4 flex-1 flex flex-col">
                          <h3 className="font-bold text-sm md:text-base text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors line-clamp-1">{product.name || 'Unknown Product'}</h3>
                          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mb-2 capitalize line-clamp-1">{product.shape || 'Standard'} · {product.category || 'General'}</p>
                          <div className="flex items-center gap-2 mt-auto">
                             <span className="text-brand-900 dark:text-brand-400 font-semibold text-sm md:text-base">₹{product.price || 0}</span>
                          </div>
                          <button
                            className={`mt-3 md:mt-4 w-full py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-medium transition-colors flex items-center justify-center gap-1.5 md:gap-2 ${
                              product.stock === 0 
                                ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed' 
                                : 'bg-slate-900 dark:bg-slate-700 text-white hover:bg-brand-600 dark:hover:bg-brand-600'
                            }`}
                            disabled={product.stock === 0}
                            onClick={(e) => {
                              e.preventDefault();
                              if (product.stock === 0) return;
                              if (product.type === 'contact-lenses') {
                                navigate(`/product/${product.id}`);
                              } else {
                                addToCart(product, LENS_OPTIONS[0]);
                              }
                            }}
                          >
                            {product.stock === 0 ? (
                                <span>Out of Stock</span>
                            ) : product.type === 'contact-lenses' ? (
                                <>
                                    <Eye className="w-3.5 h-3.5 md:w-4 md:h-4" />
                                    <span className="hidden sm:inline">Select Power</span>
                                    <span className="sm:hidden">Select</span>
                                </>
                            ) : (
                                <>
                                    <ShoppingBag className="w-3.5 h-3.5 md:w-4 md:h-4" />
                                    <span className="hidden sm:inline">Add to Cart</span>
                                    <span className="sm:hidden">Add</span>
                                </>
                            )}
                          </button>
                        </div>
                      </div>
                    </Link>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {!loading && filteredProducts.length === 0 && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20 bg-slate-50 dark:bg-slate-800 rounded-xl"
            >
              <p className="text-slate-500 dark:text-slate-400">
                {products.length === 0 ? 'No products available yet. Please check back soon.' : 'No products match your filters.'}
              </p>
            </motion.div>
          )}

          {compareProducts.length >= 2 && (
            <div className="mt-12 border-t border-slate-200 dark:border-slate-700 pt-8">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                Compare selected frames
              </h2>
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm text-slate-700 dark:text-slate-300">
                  <thead>
                    <tr>
                      <th className="p-3 text-left text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                        Feature
                      </th>
                      {compareProducts.map(p => (
                        <th
                          key={p.id}
                          className="p-3 text-left text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide"
                        >
                          {p.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t border-slate-100 dark:border-slate-800">
                      <td className="p-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Price
                      </td>
                      {compareProducts.map(p => (
                        <td key={p.id} className="p-3">
                          ₹{p.price}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t border-slate-100 dark:border-slate-800">
                      <td className="p-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Frame shape
                      </td>
                      {compareProducts.map(p => (
                        <td key={p.id} className="p-3 capitalize">
                          {p.shape}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t border-slate-100 dark:border-slate-800">
                      <td className="p-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Type
                      </td>
                      {compareProducts.map(p => (
                        <td key={p.id} className="p-3 capitalize">
                          {p.type}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t border-slate-100 dark:border-slate-800">
                      <td className="p-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Rating
                      </td>
                      {compareProducts.map(p => (
                        <td key={p.id} className="p-3">
                          {p.rating.toFixed(1)} ★
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </PageTransition>
  );
};
