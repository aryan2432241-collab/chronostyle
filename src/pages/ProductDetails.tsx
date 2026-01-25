
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { LENS_OPTIONS } from '../constants';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Star, Check, UploadCloud, Heart, Share2, Info } from 'lucide-react';
import { LensOption, Product, Review, ManualPrescription } from '../types';
import { PageTransition } from '../components/PageTransition';
import { motion, AnimatePresence } from 'framer-motion';
import { Skeleton } from '../components/Skeleton';
import { api, endpoints, getWishlist, toggleWishlist } from '../services/api';
import { fetchProductsWithCache } from '../services/productService';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/ProductCardSkeleton';

export const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const { addToCart } = useCart();
  const { user } = useAuth();
  
  const [selectedLens, setSelectedLens] = useState<LensOption>(LENS_OPTIONS[0]);
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);
  const [prescriptionMethod, setPrescriptionMethod] = useState<'upload' | 'manual'>('upload');
  const [manualPrescription, setManualPrescription] = useState<ManualPrescription>({
    rightEye: { sph: '', cyl: '', axis: '', add: '' },
    leftEye: { sph: '', cyl: '', axis: '', add: '' },
    pd: ''
  });
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewRating, setReviewRating] = useState<number>(0);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [sortOption, setSortOption] = useState<'recent' | 'high' | 'low'>('recent');
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [wishlistUpdating, setWishlistUpdating] = useState(false);
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  const [isTryOnOpen, setIsTryOnOpen] = useState(false);

  const getFaceShapeSuggestion = (shape: string | undefined): string => {
    if (!shape) return 'Universal fit for most face shapes';
    switch (shape.toLowerCase()) {
      case 'round': return 'Best for Square, Rectangular, and Heart-shaped faces';
      case 'square': return 'Best for Round and Oval faces';
      case 'aviator': return 'Best for Heart, Oval, and Square faces';
      case 'cat-eye': return 'Best for Diamond, Heart, and Square faces';
      case 'rectangle': return 'Best for Round and Oval faces';
      case 'oval': return 'Best for Square and Rectangular faces';
      case 'wayfarer': return 'Best for Round, Oval, and Square faces';
      default: return 'Universal fit for most face shapes';
    }
  };

  const inWishlist = product ? wishlistIds.includes(product.id) : false;

  useEffect(() => {
    let isMounted = true;

    const fetchProduct = async () => {
      if (!id) {
        if (isMounted) {
          setProduct(null);
          setLoading(false);
        }
        return;
      }

      if (isMounted) {
        setLoading(true);
      }

      try {
        const response = await api.get(endpoints.product(id));
        if (!isMounted) return;
        const data = response.data as Product | null;
        if (data) {
            // Ensure numeric types for critical fields to prevent UI/Logic mismatches
            data.price = Number(data.price);
            data.stock = Number(data.stock);
            if (data.rating) data.rating = Number(data.rating);
        }
        setProduct(data);
      } catch (error) {
        if (!isMounted) return;
        setProduct(null);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Update selected lens based on product type rules
  useEffect(() => {
    if (!product) return;
    
    if (product.type === 'contact-lenses') {
      // Mandatory power for contacts
      const powerOption = LENS_OPTIONS.find(o => o.id === 'single_vision') || LENS_OPTIONS[1];
      setSelectedLens(powerOption);
    } else {
      // Default to Frame Only for others (sunglasses forced later in UI)
      setSelectedLens(LENS_OPTIONS[0]);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    try {
      const key = 'optistyle_recent_products';
      const saved = typeof window !== 'undefined' ? localStorage.getItem(key) : null;
      const existing = saved ? (JSON.parse(saved) as string[]) : [];
      const filtered = existing.filter(pid => pid !== product.id);
      const updated = [product.id, ...filtered].slice(0, 6);
      localStorage.setItem(key, JSON.stringify(updated));
    } catch {
    }
  }, [product]);

  useEffect(() => {
    if (!product?.id) {
      setReviews([]);
      return;
    }
    let cancelled = false;
    const load = async () => {
      setReviewsLoading(true);
      try {
        const response = await api.get(endpoints.productReviews(product.id));
        if (cancelled) return;
        const data = response.data as Review[];
        setReviews(Array.isArray(data) ? data : []);
      } catch {
        if (!cancelled) {
          setReviews([]);
        }
      } finally {
        if (!cancelled) {
          setReviewsLoading(false);
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [product?.id]);

  useEffect(() => {
    if (!product?.id) {
      setRelatedProducts([]);
      return;
    }
    let cancelled = false;
    const load = async () => {
      setRelatedLoading(true);
      try {
        const all = await fetchProductsWithCache();
      if (cancelled) return;
      const filtered = all.filter((p: Product) => p.id !== product.id && p.category === product.category);
      setRelatedProducts(filtered.slice(0, 4));
      } catch {
        if (!cancelled) {
          setRelatedProducts([]);
        }
      } finally {
        if (!cancelled) {
          setRelatedLoading(false);
        }
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [product?.id]);

  useEffect(() => {
    if (!user) {
      setWishlistIds([]);
      return;
    }
    
    getWishlist()
      .then(items => setWishlistIds(items.map(p => p.id)))
      .catch(() => setWishlistIds([]));
  }, [user]);

  useEffect(() => {
    if (!product) return;

    const title = `${product.name} | ${product.category} Eyewear Online | OptiStyle`;
    const description =
      product.description ||
      'Shop premium eyeglasses and sunglasses from OptiStyle with prescription lenses, free eye test and fast shipping across India.';
    const url = `https://optistyle.com/product/${product.id}`;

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
    upsertMetaTag('property', 'og:type', 'product');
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
  }, [product]);

  const totalReviews = reviews.length;
  const averageRating =
    totalReviews > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews
      : product?.rating || 0;

  const ratingBreakdown = [5, 4, 3, 2, 1].map(star => ({
    star,
    count: reviews.filter(r => r.rating === star).length,
  }));

  const sortedReviews = (() => {
    const base = [...reviews];
    if (sortOption === 'high') {
      base.sort((a, b) => b.rating - a.rating);
    } else if (sortOption === 'low') {
      base.sort((a, b) => a.rating - b.rating);
    } else {
      base.sort((a, b) => {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bTime - aTime;
      });
    }
    return base;
  })();

  const productStructuredData = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        image:
          product.images && product.images.length > 0
            ? product.images
            : [product.image],
        description:
          product.description ||
          'Premium eyewear from OptiStyle with prescription-ready lenses and honest pricing.',
        sku: product.id,
        brand: {
          '@type': 'Brand',
          name: 'OptiStyle',
        },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: product.price,
          url: `https://optistyle.com/product/${product.id}`,
          availability: 'https://schema.org/InStock',
        },
        aggregateRating:
          totalReviews > 0
            ? {
                '@type': 'AggregateRating',
                ratingValue: averageRating.toFixed(1),
                reviewCount: totalReviews,
              }
            : undefined,
      }
    : null;

  const breadcrumbStructuredData = product
    ? {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: 'https://optistyle.com/',
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Shop',
            item: 'https://optistyle.com/shop',
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: product.name,
            item: `https://optistyle.com/product/${product.id}`,
          },
        ],
      }
    : null;

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !user) return;
    if (!reviewRating || !reviewComment.trim()) {
      setReviewError('Please add a rating and review text.');
      return;
    }
    setReviewError(null);
    setReviewSubmitting(true);
    try {
      await api.post(endpoints.productReviews(product.id), {
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviewRating(0);
      setReviewComment('');
      const response = await api.get(endpoints.productReviews(product.id));
      const data = response.data as Review[];
      setReviews(Array.isArray(data) ? data : []);
    } catch {
      setReviewError('Could not submit your review. Please try again.');
    } finally {
      setReviewSubmitting(false);
    }
  };

  const handleToggleWishlist = async (e?: React.MouseEvent, id?: string) => {
    if (e) e.preventDefault();
    const targetId = id || product?.id;
    
    if (!user || !targetId) return;
    
    setWishlistUpdating(true);
    try {
      const result = await toggleWishlist(targetId);
      setWishlistIds(result.productIds);
    } catch {
      // Error handling
    } finally {
      setWishlistUpdating(false);
    }
  };

  const handleShare = async () => {
    if (!product) return;
    const url = `${window.location.origin}${window.location.pathname}#/product/${product.id}`;
    const title = product.name;
    const text = 'Check out this frame on OptiStyle';

    try {
      const navAny = navigator as any;
      if (navAny.share) {
        await navAny.share({ title, text, url });
        setShareMessage('Link shared');
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        setShareMessage('Link copied');
      } else {
        setShareMessage('Share not supported on this device');
      }
    } catch {
      setShareMessage('Could not share link');
    } finally {
      window.setTimeout(() => {
        setShareMessage(null);
      }, 2000);
    }
  };

  if (!loading && !product) return <div>Product not found</div>;

  const handleAddToCart = () => {
    if (product) {
      addToCart(
        product, 
        selectedLens, 
        prescriptionMethod === 'upload' ? prescriptionFile : null,
        prescriptionMethod === 'manual' ? manualPrescription : null
      );
    }
  };

  const handleBuyNow = () => {
    if (product) {
      addToCart(
        product, 
        selectedLens, 
        prescriptionMethod === 'upload' ? prescriptionFile : null,
        prescriptionMethod === 'manual' ? manualPrescription : null
      );
      navigate('/checkout');
    }
  };

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-32 md:pb-12">
      {productStructuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productStructuredData) }}
        />
      )}
      {breadcrumbStructuredData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbStructuredData) }}
        />
      )}
      <div aria-live="polite" className="sr-only">
        {shareMessage}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-24">
        {/* Gallery */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <Skeleton className="aspect-[4/3] w-full rounded-2xl" />
                <div className="grid grid-cols-3 gap-4">
                  {[1, 2, 3].map(i => (
                    <Skeleton key={i} className="aspect-square w-full rounded-lg" />
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0, x: -20 }} 
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                {product && (
                  <>
                    <div className="aspect-[4/3] bg-slate-100 dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm relative">
                      <motion.img 
                        key={activeImage}
                        src={
                          (product.images && product.images.length > 0
                            ? product.images
                            : [product.image])[activeImage]
                        }
                        alt={product.name} 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.3 }}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    {product.images && product.images.length > 1 && (
                      <div className="grid grid-cols-3 gap-4 mt-4">
                        {product.images.map((img, index) => (
                          <motion.div 
                            key={img}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setActiveImage(index)}
                            className={`aspect-square bg-slate-50 dark:bg-slate-700 rounded-lg overflow-hidden cursor-pointer border-2 transition-colors ${
                              activeImage === index ? 'border-brand-600 dark:border-brand-400' : 'border-transparent'
                            }`}
                          >
                            <img 
                              src={img} 
                              alt={product.name} 
                              className="w-full h-full object-cover" 
                            />
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Info */}
        <motion.div
           initial={{ opacity: 0, x: 20 }}
           animate={{ opacity: 1, x: 0 }}
           transition={{ duration: 0.5, delay: 0.2 }}
        >
          {loading ? (
            <div className="space-y-6 mb-8">
               <div className="flex gap-2">
                 <Skeleton className="h-6 w-6 rounded-full" />
                 <Skeleton className="h-6 w-20" />
               </div>
               <Skeleton className="h-12 w-3/4" />
               <Skeleton className="h-8 w-1/4" />
               <div className="space-y-2 pt-2">
                 <Skeleton className="h-4 w-full" />
                 <Skeleton className="h-4 w-full" />
                 <Skeleton className="h-4 w-2/3" />
               </div>
            </div>
          ) : (
            <div className="mb-8">
              <div className="flex items-center gap-2 text-yellow-500 mb-2">
                <Star className="w-4 h-4 fill-current" />
                <span className="text-slate-900 dark:text-white font-bold">
                  {averageRating.toFixed(1)}
                </span>
                <span className="text-slate-400 dark:text-slate-500 text-sm">
                  {totalReviews > 0 ? `(${totalReviews} reviews)` : 'No reviews yet'}
                </span>
              </div>
              <h1 className="text-4xl font-serif font-bold text-slate-900 dark:text-white mb-2">{product!.name}</h1>
              <div className="flex items-center justify-between mt-3">
                <div className="flex flex-col">
                  <p className="text-xl font-bold text-slate-900 dark:text-white">
                    ₹{product!.price + selectedLens.price}
                  </p>
                  {product!.stock < 5 && product!.stock > 0 && (
                    <p className="text-xs text-red-500 font-medium animate-pulse">
                      Hurry! Only {product!.stock} left in stock!
                    </p>
                  )}
                  {product!.stock === 0 && (
                     <p className="text-xs text-red-500 font-medium">Out of Stock</p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  {product!.stock === 0 ? (
                    <Button 
                      size="md" 
                      className="px-8 cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500 border border-slate-200 dark:border-slate-700 shadow-none hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-400 dark:hover:text-slate-500" 
                      disabled
                    >
                      Out of Stock
                    </Button>
                  ) : (
                    <>
                      <Button size="md" className="px-8" onClick={handleBuyNow}>
                        Buy Now
                      </Button>
                      <Button size="md" variant="outline" className="px-8" onClick={handleAddToCart}>
                        Add to Bag
                      </Button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleToggleWishlist}
                    disabled={!user || wishlistUpdating}
                    className={`p-2 rounded-full border text-sm flex items-center justify-center transition-colors ${
                      inWishlist
                        ? 'border-red-500 text-red-500 bg-red-50 dark:bg-red-900/20'
                        : 'border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400'
                    } ${!user ? 'opacity-60 cursor-not-allowed' : ''}`}
                    aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        inWishlist ? 'fill-current' : ''
                      }`}
                    />
                  </button>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="p-2 rounded-full border text-sm flex items-center justify-center transition-colors border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400"
                    aria-label="Share this product"
                  >
                    <Share2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Includes frame and selected lenses.
              </p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed mt-4">{product!.description}</p>
            </div>
          )}

          {!loading && product && (
            <div className="mb-10">
              <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-dashed border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-slate-900 dark:text-white mb-2 text-sm">
                  Frame size guide
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                  Most faces fit a medium size. Use these numbers on your existing frame as a reference.
                </p>
                <div className="grid grid-cols-3 gap-3 text-center text-[11px] text-slate-600 dark:text-slate-300">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Lens width</p>
                    <p className="mt-1">48–52 mm</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Bridge</p>
                    <p className="mt-1">16–20 mm</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Temple</p>
                    <p className="mt-1">135–145 mm</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {!loading && product && (
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-100 dark:border-blue-800 mt-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-800 rounded-lg text-blue-600 dark:text-blue-300">
                   <Info className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-1">
                    Face Shape Recommendation
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {getFaceShapeSuggestion(product.shape)}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="border-t border-slate-200 dark:border-slate-700 py-6 space-y-6">
              <>
                <h3 className="font-bold text-slate-900 dark:text-white">
                    {product?.type === 'contact-lenses' ? 'Select Power' : 'Select Lenses'}
                </h3>
                <div className="space-y-3">
                  {loading ? (
                    [1, 2, 3, 4].map(i => (
                      <div key={i} className="p-4 rounded-xl border border-slate-200 dark:border-slate-700">
                        <div className="flex justify-between items-center mb-2">
                          <Skeleton className="h-5 w-1/3" />
                          <Skeleton className="h-5 w-16" />
                        </div>
                        <Skeleton className="h-4 w-3/4" />
                      </div>
                    ))
                  ) : (
                    LENS_OPTIONS.filter(option => {
                        if (product?.type === 'contact-lenses') return option.id === 'single_vision';
                        if (product?.type === 'sunglasses') return option.id === 'frame_only';
                        return true;
                    }).map(option => (
                      <motion.div 
                        key={option.id}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setSelectedLens(option)}
                        className={`p-4 rounded-xl border-2 cursor-pointer transition-colors ${
                          selectedLens.id === option.id 
                            ? 'border-brand-600 bg-brand-50 dark:bg-brand-900/20 dark:border-brand-400' 
                            : 'border-slate-200 dark:border-slate-700 hover:border-brand-200 dark:hover:border-brand-800'
                        }`}
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="font-semibold text-slate-900 dark:text-white">
                              {product?.type === 'contact-lenses' && option.id === 'single_vision' ? 'Enter Power Details' : option.name}
                          </span>
                          <span className="text-slate-600 dark:text-slate-300">
                            {option.price === 0 ? 'Free' : `+₹${option.price}`}
                          </span>
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{option.description}</p>
                      </motion.div>
                    ))
                  )}
                </div>
              </>

            <AnimatePresence>
              {!loading && (selectedLens.id !== 'frame_only' || product?.type === 'contact-lenses') && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="space-y-4 pt-2">
                    <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                      <button
                        className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                          prescriptionMethod === 'upload'
                            ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                        onClick={() => setPrescriptionMethod('upload')}
                      >
                        Upload Photo
                      </button>
                      <button
                        className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${
                          prescriptionMethod === 'manual'
                            ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                        }`}
                        onClick={() => setPrescriptionMethod('manual')}
                      >
                        Enter Manually
                      </button>
                    </div>

                    {prescriptionMethod === 'upload' ? (
                      <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-600">
                        <label className="flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors rounded-lg p-2">
                          <UploadCloud className="w-8 h-8 text-slate-400 dark:text-slate-500 mb-2" />
                          <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Upload Prescription</span>
                          <span className="text-xs text-slate-500 dark:text-slate-400 mt-1">.jpg, .png, or .pdf</span>
                          <input type="file" className="hidden" onChange={(e) => setPrescriptionFile(e.target.files?.[0] || null)} />
                        </label>
                        {prescriptionFile && (
                          <div className="mt-3 flex items-center gap-2 text-sm text-green-600 dark:text-green-400 justify-center font-medium bg-green-50 dark:bg-green-900/20 p-2 rounded-lg">
                            <Check className="w-4 h-4" /> {prescriptionFile.name}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <h4 className="text-xs font-semibold text-slate-900 dark:text-white mb-2 uppercase tracking-wider">Right Eye (OD)</h4>
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                placeholder="SPH"
                                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500 outline-none"
                                value={manualPrescription.rightEye.sph}
                                onChange={(e) => setManualPrescription(prev => ({ ...prev, rightEye: { ...prev.rightEye, sph: e.target.value } }))}
                              />
                              <input
                                type="text"
                                placeholder="CYL"
                                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500 outline-none"
                                value={manualPrescription.rightEye.cyl || ''}
                                onChange={(e) => setManualPrescription(prev => ({ ...prev, rightEye: { ...prev.rightEye, cyl: e.target.value } }))}
                              />
                              <input
                                type="text"
                                placeholder="AXIS"
                                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500 outline-none"
                                value={manualPrescription.rightEye.axis || ''}
                                onChange={(e) => setManualPrescription(prev => ({ ...prev, rightEye: { ...prev.rightEye, axis: e.target.value } }))}
                              />
                              <input
                                type="text"
                                placeholder="ADD"
                                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500 outline-none"
                                value={manualPrescription.rightEye.add || ''}
                                onChange={(e) => setManualPrescription(prev => ({ ...prev, rightEye: { ...prev.rightEye, add: e.target.value } }))}
                              />
                            </div>
                          </div>
                          <div>
                            <h4 className="text-xs font-semibold text-slate-900 dark:text-white mb-2 uppercase tracking-wider">Left Eye (OS)</h4>
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                placeholder="SPH"
                                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500 outline-none"
                                value={manualPrescription.leftEye.sph}
                                onChange={(e) => setManualPrescription(prev => ({ ...prev, leftEye: { ...prev.leftEye, sph: e.target.value } }))}
                              />
                              <input
                                type="text"
                                placeholder="CYL"
                                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500 outline-none"
                                value={manualPrescription.leftEye.cyl || ''}
                                onChange={(e) => setManualPrescription(prev => ({ ...prev, leftEye: { ...prev.leftEye, cyl: e.target.value } }))}
                              />
                              <input
                                type="text"
                                placeholder="AXIS"
                                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500 outline-none"
                                value={manualPrescription.leftEye.axis || ''}
                                onChange={(e) => setManualPrescription(prev => ({ ...prev, leftEye: { ...prev.leftEye, axis: e.target.value } }))}
                              />
                              <input
                                type="text"
                                placeholder="ADD"
                                className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500 outline-none"
                                value={manualPrescription.leftEye.add || ''}
                                onChange={(e) => setManualPrescription(prev => ({ ...prev, leftEye: { ...prev.leftEye, add: e.target.value } }))}
                              />
                            </div>
                          </div>
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold text-slate-900 dark:text-white mb-2 uppercase tracking-wider">Pupillary Distance (PD)</h4>
                          <input
                            type="text"
                            placeholder="e.g., 63 or 31.5/31.5"
                            className="w-full text-sm px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-brand-500 outline-none"
                            value={manualPrescription.pd || ''}
                            onChange={(e) => setManualPrescription(prev => ({ ...prev, pd: e.target.value }))}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="border-t border-slate-200 dark:border-slate-700 pt-6 mt-6" />
        </motion.div>
      </div>

      {/* Sticky Mobile Action Bar */}
      {!loading && product && (
        <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-4 md:hidden z-40 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] pb-safe">
          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col">
              <span className="text-xs text-slate-500 dark:text-slate-400">Total Price</span>
              <span className="text-xl font-bold text-slate-900 dark:text-white">₹{product.price + selectedLens.price}</span>
            </div>
            <Button size="lg" className="flex-1 shadow-lg" onClick={handleAddToCart} disabled={product.stock === 0}>
              {product.stock === 0 ? 'Out of Stock' : 'Add to Bag'}
            </Button>
          </div>
        </div>
      )}

      {!loading && product && (
        <>
          {(relatedLoading || relatedProducts.length > 0) && (
            <section className="mt-16 border-t border-slate-200 dark:border-slate-700 pt-10">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 dark:text-white text-lg">
                  You may also like
                </h3>
              </div>
              {relatedLoading && relatedProducts.length === 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  {[...Array(4)].map((_, i) => (
                    <ProductCardSkeleton key={i} className="h-full" />
                  ))}
                </div>
              ) : (
                relatedProducts.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {relatedProducts.map(item => (
                      <ProductCard 
                        key={item.id}
                        product={item}
                        wishlistIds={wishlistIds}
                        onToggleWishlist={handleToggleWishlist}
                        className="h-full"
                      />
                    ))}
                  </div>
                )
              )}
            </section>
          )}

          <section className="mt-16 border-t border-slate-200 dark:border-slate-700 pt-10">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8 mb-6">
              <div>
                <h3 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span>Customer reviews</span>
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {totalReviews > 0
                    ? `Based on ${totalReviews} review${totalReviews > 1 ? 's' : ''}.`
                    : 'No reviews yet. Be the first to review this frame.'}
                </p>
              </div>
              {totalReviews > 0 && (
                <div className="flex items-center gap-4">
                  <div className="text-3xl font-bold text-slate-900 dark:text-white">
                    {averageRating.toFixed(1)}
                  </div>
                  <div className="space-y-1 text-xs text-slate-500 dark:text-slate-400 w-40">
                    {ratingBreakdown.map(row => (
                      <div
                        key={row.star}
                        className="flex items-center gap-2"
                      >
                        <span className="w-6 text-right">
                          {row.star}★
                        </span>
                        <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-yellow-400"
                            style={{
                              width:
                                totalReviews > 0
                                  ? `${(row.count / totalReviews) * 100}%`
                                  : '0%',
                            }}
                          />
                        </div>
                        <span className="w-8 text-right text-[11px]">
                          {row.count}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[minmax(0,2fr)_minmax(0,1.2fr)] gap-8">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {totalReviews > 0 ? 'All reviews' : 'Reviews'}
                  </p>
                  {totalReviews > 0 && (
                    <select
                      className="text-xs border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      value={sortOption}
                      onChange={e =>
                        setSortOption(e.target.value as 'recent' | 'high' | 'low')
                      }
                    >
                      <option value="recent">Most recent</option>
                      <option value="high">Highest rating</option>
                      <option value="low">Lowest rating</option>
                    </select>
                  )}
                </div>

                {reviewsLoading ? (
                  <div className="space-y-4">
                    {[1, 2].map(i => (
                      <div
                        key={i}
                        className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <Skeleton className="h-4 w-24" />
                          <Skeleton className="h-4 w-10" />
                        </div>
                        <Skeleton className="h-4 w-full mb-1" />
                        <Skeleton className="h-4 w-2/3" />
                      </div>
                    ))}
                  </div>
                ) : totalReviews > 0 ? (
                  <div className="space-y-4">
                    {sortedReviews.map(review => (
                      <div
                        key={review.id}
                        className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-slate-100 dark:border-slate-700"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-white">
                              {review.userName || 'Customer'}
                            </p>
                            {review.verifiedPurchase && (
                              <p className="text-[11px] text-green-600 dark:text-green-400 font-medium">
                                Verified purchase
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <Star className="w-3 h-3 text-yellow-400 fill-current" />
                            <span>{review.rating.toFixed(1)}</span>
                          </div>
                        </div>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mb-1">
                          {review.createdAt
                            ? new Date(review.createdAt).toLocaleDateString('en-IN')
                            : ''}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                          {review.comment}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    There are no reviews for this product yet.
                  </p>
                )}
              </div>

              <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700">
                <p className="font-semibold text-slate-900 dark:text-white text-sm mb-2">
                  {user ? 'Write a review' : 'Login to review this product'}
                </p>
                {user ? (
                  <form className="space-y-3" onSubmit={handleSubmitReview}>
                    <div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">
                        Rating
                      </p>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map(value => (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setReviewRating(value)}
                            className={
                              value <= reviewRating
                                ? 'text-yellow-400'
                                : 'text-slate-300 dark:text-slate-600'
                            }
                          >
                            <Star className="w-5 h-5 fill-current" />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">
                        Share your experience
                      </p>
                      <textarea
                        className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3 py-2 outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 resize-none min-h-[80px]"
                        value={reviewComment}
                        onChange={e => setReviewComment(e.target.value)}
                        placeholder="How is the fit, comfort and quality?"
                      />
                    </div>
                    {reviewError && (
                      <p className="text-xs text-red-600 dark:text-red-400">
                        {reviewError}
                      </p>
                    )}
                    <Button
                      type="submit"
                      className="w-full text-sm"
                      loading={reviewSubmitting}
                    >
                      {reviewSubmitting ? 'Submitting...' : 'Submit review'}
                    </Button>
                  </form>
                ) : (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Please sign in to share your experience with this frame.
                  </p>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </PageTransition>
  );
};
