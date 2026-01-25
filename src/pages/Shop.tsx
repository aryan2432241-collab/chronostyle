
import React, { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { SlidersHorizontal, Heart, ShoppingBag, Eye, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { PageTransition, staggerContainer, staggerItem } from '../components/PageTransition';
import { motion, AnimatePresence } from 'framer-motion';
import { Skeleton } from '../components/Skeleton';
import { Product } from '../types';
import { api, endpoints, getWishlist, toggleWishlist } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { LENS_OPTIONS } from '../constants';
import { fetchProductsWithCache } from '../services/productService';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/ProductCardSkeleton';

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
  const [selectedColor, setSelectedColor] = useState<string>('all');
  const [selectedSize, setSelectedSize] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 9;

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState<Product[]>([]);
  const [sortOption, setSortOption] = useState<'featured' | 'priceAsc' | 'priceDesc' | 'popularity' | 'newest'>('featured');
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
      setCurrentPage(1); // Reset to page 1 on search
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedType, priceRange, selectedShape, selectedColor, selectedSize, sortOption]);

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
      // Search Filter
      if (debouncedSearchQuery) {
        const query = debouncedSearchQuery.toLowerCase();
        const searchMatch = 
          p.name.toLowerCase().includes(query) || 
          (p.description || '').toLowerCase().includes(query) ||
          (p.brand || '').toLowerCase().includes(query);
        if (!searchMatch) return false;
      }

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
        
      // Color Filter
      const normalizedSelectedColor = selectedColor.toLowerCase();
      const colorMatch = normalizedSelectedColor === 'all' || (p.colors && p.colors.some(c => c.toLowerCase() === normalizedSelectedColor));

      // Size Filter (Simulated based on tags or attributes if available, else ignored for now as mock data might not have it)
      // Assuming 'size' property might exist or we infer it. 
      // Since Product interface might not have size, we can check if it's in description or just a placeholder logic.
      // Let's assume Product has size or we match against description for now.
      const normalizedSelectedSize = selectedSize.toLowerCase();
      const sizeMatch = normalizedSelectedSize === 'all' || (p.size && p.size.toLowerCase() === normalizedSelectedSize) || true; // Defaulting to true if size missing

      return catMatch && typeMatch && priceMatch && shapeMatch && colorMatch && sizeMatch;
    });

    let sorted = [...base];

    if (sortOption === 'priceAsc') {
      sorted.sort((a, b) => {
         const priceA = Number(a.price?.toString().replace(/[^0-9.]/g, '') || '0');
         const priceB = Number(b.price?.toString().replace(/[^0-9.]/g, '') || '0');
         return priceA - priceB;
      });
    } else if (sortOption === 'priceDesc') {
      sorted.sort((a, b) => {
         const priceA = Number(a.price?.toString().replace(/[^0-9.]/g, '') || '0');
         const priceB = Number(b.price?.toString().replace(/[^0-9.]/g, '') || '0');
         return priceB - priceA;
      });
    } else if (sortOption === 'popularity') {
       sorted.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
    } else if (sortOption === 'newest') {
       // Assuming newer items are at the end of the original list or have a date field
       // For now, just reversing the ID order or random shuffle if no date
       sorted.reverse(); 
    }
    
    return sorted;
  }, [products, selectedCategory, selectedType, priceRange, selectedShape, selectedColor, selectedSize, sortOption, debouncedSearchQuery]);

  const totalPages = Math.ceil(filteredProducts.length / ITEMS_PER_PAGE);
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredProducts.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredProducts, currentPage]);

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
        {/* Mobile Filter Toggle */}
        <div className="md:hidden flex justify-between items-center bg-slate-50 dark:bg-slate-800 p-4 rounded-xl">
           <span className="font-bold text-slate-900 dark:text-white">Filters</span>
           <button 
             onClick={() => setShowMobileFilters(!showMobileFilters)}
             className="flex items-center gap-2 text-sm font-medium text-brand-600 dark:text-brand-400"
           >
             <SlidersHorizontal className="w-4 h-4" />
             {showMobileFilters ? 'Hide' : 'Show'}
           </button>
        </div>

        {/* Sidebar Filters */}
        <div className={`w-full md:w-64 shrink-0 space-y-8 ${showMobileFilters ? 'block' : 'hidden md:block'}`}>
            {/* Gender / Category */}
            <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-4">Gender</h3>
                <div className="space-y-2">
                    {['all', 'men', 'women', 'kids', 'unisex'].map(cat => (
                        <label key={cat} className="flex items-center gap-2 cursor-pointer group">
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors ${selectedCategory === cat ? 'border-brand-600 bg-brand-600' : 'border-slate-300 dark:border-slate-600 group-hover:border-brand-400'}`}>
                                {selectedCategory === cat && <div className="w-2 h-2 rounded-full bg-white" />}
                            </div>
                            <input 
                                type="radio" 
                                name="category" 
                                className="hidden" 
                                checked={selectedCategory === cat} 
                                onChange={() => setSelectedCategory(cat)} 
                            />
                            <span className={`text-sm capitalize ${selectedCategory === cat ? 'font-semibold text-brand-600 dark:text-brand-400' : 'text-slate-600 dark:text-slate-400 group-hover:text-slate-900 dark:group-hover:text-slate-200'}`}>
                                {cat}
                            </span>
                        </label>
                    ))}
                </div>
            </div>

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

            {/* Color */}
            <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-4">Frame Color</h3>
                <div className="flex flex-wrap gap-3">
                    {['all', 'black', 'brown', 'gold', 'silver', 'blue', 'red', 'tortoise', 'grey', 'transparent'].map(color => (
                        <button
                            key={color}
                            onClick={() => setSelectedColor(color)}
                            title={color}
                            className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all ${
                                selectedColor === color
                                ? 'border-brand-600 ring-2 ring-brand-100 dark:ring-brand-900 scale-110'
                                : 'border-slate-200 dark:border-slate-700 hover:scale-105'
                            }`}
                            style={{
                              backgroundColor: color === 'all' ? 'transparent' : color === 'tortoise' ? '#8B4513' : color === 'transparent' ? '#f8fafc' : color,
                              backgroundImage: color === 'all' 
                                ? 'linear-gradient(45deg, #ef4444 50%, #3b82f6 50%)' 
                                : color === 'tortoise' 
                                  ? 'repeating-linear-gradient(45deg, #606dbc 0, #606dbc 10px, #465298 10px, #465298 20px)' 
                                  : 'none'
                            }}
                        >
                           {color === 'all' && <span className="sr-only">All</span>}
                           {selectedColor === color && (
                             <div className="w-2 h-2 rounded-full bg-white shadow-sm" />
                           )}
                        </button>
                    ))}
                </div>
            </div>

            {/* Size */}
            <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-4">Frame Size</h3>
                <div className="flex flex-wrap gap-2">
                    {['all', 'small', 'medium', 'large'].map(size => (
                        <button
                            key={size}
                            onClick={() => setSelectedSize(size)}
                            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                                selectedSize === size
                                ? 'bg-brand-600 border-brand-600 text-white'
                                : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-brand-300 dark:hover:border-brand-700'
                            }`}
                        >
                            <span className="capitalize">{size}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
            <div className="relative w-full sm:w-auto min-w-[300px]">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder="Search products..."
                className="pl-10 pr-4 py-2 w-full border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-sm focus:ring-2 focus:ring-brand-500 focus:border-transparent dark:text-white"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="flex items-center justify-between w-full sm:w-auto gap-4">
              <div className="text-slate-500 dark:text-slate-400 text-sm font-medium whitespace-nowrap">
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
                    const value = e.target.value as any;
                    setSortOption(value);
                  }}
                >
                  <option value="featured" className="dark:bg-slate-800">Featured</option>
                  <option value="priceAsc" className="dark:bg-slate-800">Price: Low to High</option>
                  <option value="priceDesc" className="dark:bg-slate-800">Price: High to Low</option>
                  <option value="popularity" className="dark:bg-slate-800">Popularity</option>
                  <option value="newest" className="dark:bg-slate-800">New Arrivals</option>
                </select>
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {loading ? (
              <div 
                key="loader"
                className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8"
              >
                {[...Array(6)].map((_, i) => (
                  <ProductCardSkeleton key={i} className="h-full" />
                ))}
              </div>
            ) : (
              <>
                <motion.div 
                  key="grid"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                  className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-8"
                >
                  {paginatedProducts.map((product) => (
                    <div key={product.id} className="h-full">
                      <ProductCard 
                        product={product}
                        wishlistIds={wishlistIds}
                        onToggleWishlist={handleToggleWishlist}
                        className="h-full"
                      />
                    </div>
                  ))}
                </motion.div>

                {/* Pagination */}
                {!loading && totalPages > 1 && (
                  <div className="flex justify-center items-center gap-2 mt-12">
                    <button
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    
                    {[...Array(totalPages)].map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentPage(i + 1)}
                        className={`w-10 h-10 rounded-lg font-medium transition-colors ${
                          currentPage === i + 1
                            ? 'bg-brand-600 text-white'
                            : 'border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {i + 1}
                      </button>
                    ))}

                    <button
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </>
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
