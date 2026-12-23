
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { LENS_OPTIONS } from '../constants';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/Button';
import { Star, Check, Heart, Share2, Info } from 'lucide-react';
import { LensOption, Product, Review } from '../types';
import { PageTransition } from '../components/PageTransition';
import { motion, AnimatePresence } from 'framer-motion';
import { Skeleton } from '../components/Skeleton';
import { api, endpoints, getWishlist, toggleWishlist } from '../services/api';
import { fetchProductsWithCache, fetchProductByIdWithFallback } from '../services/productService';
import { Image } from '../components/Image';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/ProductCardSkeleton';
import { ProductDetailsSkeleton } from '../components/ProductDetailsSkeleton';
import { SEO } from '../components/SEO';
import { LensSelectionModal } from '../components/LensSelectionModal';
import { VisionType, LensPackage } from '../types';
import { VISION_TYPES } from '../constants';

export const ProductDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<Product | null>(null);
  const { addToCart } = useCart();
  const { user } = useAuth();

  const [selectedLens, setSelectedLens] = useState<LensOption>(LENS_OPTIONS[0]);
  const [selectedLensPackage, setSelectedLensPackage] = useState<LensPackage | null>(null);
  const [isLensModalOpen, setIsLensModalOpen] = useState(false);

  // Update selected edition/care package logic
  useEffect(() => {
    if (!product) return;

    const standardType = VISION_TYPES.find(v => v.id === 'standard_box');
    const standardPkg = standardType?.packages[0];

    if (standardPkg && standardType) {
      setSelectedLensPackage(standardPkg);
      setSelectedLens(standardPkg);
    }
  }, [product]);

  // Handle Modal Selection
  const handleLensSelect = (pkg: LensPackage, _vision: VisionType) => {
    setSelectedLensPackage(pkg);
    setSelectedLens(pkg); // Sync compatibility

    setIsLensModalOpen(false);
  };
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

  const getCaseShapeRecommendation = (shape: string | undefined): string => {
    if (!shape) return 'Balanced proportions for everyday and formal wear';
    switch (shape.toLowerCase()) {
      case 'round': return 'Timeless silhouette ideal for formal attire, business wear, and slim-to-medium wrists';
      case 'square': return 'Bold architectural presence suited for statement casual and modern office looks';
      case 'rectangle': return 'Classic dress-watch profile that slides effortlessly under shirt cuffs';
      case 'tonneau': return 'Distinctive curved luxury case designed for collectors and evening wear';
      case 'cushion': return 'Vintage-inspired comfort fit great for medium-to-large wrists';
      case 'octagonal': return 'Sport-luxury geometry combining rugged edge with sharp tailoring';
      case 'oval': return 'Refined, understated elegance ideal for dress occasions and gifting';
      default: return 'Versatile case profile suited for every occasion';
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
        const data = await fetchProductByIdWithFallback(id);
        if (!isMounted) return;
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



  useEffect(() => {
    if (!product) return;
    try {
      const key = 'chronostyle_recent_products';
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
        'Authentic luxury, analog, or digital timepiece from ChronoStyle with honest pricing and warranty.',
      sku: product.id,
      brand: {
        '@type': 'Brand',
        name: product.brand || 'ChronoStyle',
      },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: product.price,
        url: `https://chronostyle.in/product/${product.id}`,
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
          item: 'https://chronostyle.in/',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Shop',
          item: 'https://chronostyle.in/shop',
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: product.name,
          item: `https://chronostyle.in/product/${product.id}`,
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
    const text = 'Check out this watch on ChronoStyle';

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
      addToCart(product, selectedLens, selectedLensPackage, null, null);
    }
  };

  const handleBuyNow = () => {
    if (product) {
      addToCart(product, selectedLens, selectedLensPackage, null, null);
      navigate('/checkout');
    }
  };

  if (loading) {
    return (
      <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-32 md:pb-12">
        <ProductDetailsSkeleton />
      </PageTransition>
    );
  }

  return (
    <PageTransition className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-32 md:pb-12">
      <SEO
        title={product ? product.name : 'Product Details'}
        description={product ? product.description : 'View timepiece details and specifications at ChronoStyle.'}
        url={product ? `/product/${product.id}` : ''}
        image={product ? product.image : undefined}
      />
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
                      <Image
                        key={activeImage}
                        src={
                          (product.images && product.images.length > 0
                            ? product.images
                            : [product.image])[activeImage]
                        }
                        alt={product.name}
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
                            className={`aspect-square bg-slate-50 dark:bg-slate-700 rounded-lg overflow-hidden cursor-pointer border-2 transition-colors ${activeImage === index ? 'border-brand-600 dark:border-brand-400' : 'border-transparent'
                              }`}
                          >
                            <Image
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
              <div className="flex flex-col gap-4 mt-3 sm:flex-row sm:items-center sm:justify-between">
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
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar w-full sm:w-auto pb-1">
                  {product!.stock === 0 ? (
                    <Button
                      size="md"
                      className="px-8 flex-shrink-0 cursor-not-allowed bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500 border border-slate-200 dark:border-slate-700 shadow-none hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-400 dark:hover:text-slate-500"
                      disabled
                    >
                      Out of Stock
                    </Button>
                  ) : (
                    <>
                      <Button size="md" className="px-3 md:px-8 flex-shrink-0" onClick={handleBuyNow}>
                        Buy Now
                      </Button>
                      <Button size="md" variant="outline" className="px-3 md:px-8 whitespace-nowrap flex-shrink-0" onClick={handleAddToCart}>
                        Add to Bag
                      </Button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={handleToggleWishlist}
                    disabled={!user || wishlistUpdating}
                    className={`p-2 rounded-full border text-sm flex items-center justify-center transition-colors ${inWishlist
                      ? 'border-red-500 text-red-500 bg-red-50 dark:bg-red-900/20'
                      : 'border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500 hover:border-brand-500 hover:text-brand-600 dark:hover:text-brand-400'
                      } ${!user ? 'opacity-60 cursor-not-allowed' : ''}`}
                    aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
                  >
                    <Heart
                      className={`w-4 h-4 ${inWishlist ? 'fill-current' : ''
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
                Includes original watch, presentation box &amp; selected edition upgrade.
              </p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed mt-4">{product!.description}</p>
            </div>
          )}

          {!loading && product && (
            <div className="mb-10">
              <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4 border border-dashed border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-slate-900 dark:text-white mb-2 text-sm">
                  Case size guide
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                  Most wrists wear a 38–42 mm case comfortably. Use these dimensions as a quick reference.
                </p>
                <div className="grid grid-cols-3 gap-3 text-center text-[11px] text-slate-600 dark:text-slate-300">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Case diameter</p>
                    <p className="mt-1">38–42 mm</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Lug width</p>
                    <p className="mt-1">18–22 mm</p>
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">Case thickness</p>
                    <p className="mt-1">8–12 mm</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {!loading && product && (
            <div className="bg-slate-50 dark:bg-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-800 mt-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-brand-600/10 rounded-lg text-brand-600 dark:text-brand-500">
                  <Info className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 dark:text-white text-sm mb-1">
                    Style &amp; Occasion Recommendation
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {getCaseShapeRecommendation(product.shape)}
                  </p>
                </div>
              </div>
            </div>
          )}





          <div className="border-t border-slate-200 dark:border-slate-700 py-6 space-y-6">
            <h3 className="font-bold text-slate-900 dark:text-white">Edition &amp; Care Package</h3>

            {/* Selected Package Display */}
            <div className="p-4 rounded-xl border-2 border-brand-600 bg-brand-50/30 dark:border-brand-500 dark:bg-brand-900/10">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="font-bold text-slate-900 dark:text-white text-lg">
                    {selectedLensPackage?.name || 'Standard Watch Box'}
                  </p>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">
                    {selectedLensPackage?.description || 'Original watch with standard brand box and 1-year warranty.'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-brand-600 dark:text-brand-400 text-lg">
                    {selectedLensPackage?.price ? `+₹${selectedLensPackage.price}` : 'Included'}
                  </p>
                </div>
              </div>

              {selectedLensPackage && selectedLensPackage.features && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {selectedLensPackage.features.map((f, i) => (
                    <span key={i} className="text-xs bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 px-2 py-1 rounded-md flex items-center gap-1">
                      <Check className="w-3 h-3 text-green-500" /> {f}
                    </span>
                  ))}
                </div>
              )}

              <Button
                variant="outline"
                size="sm"
                className="mt-4 w-full border-brand-200 hover:bg-brand-50 dark:border-brand-800 dark:hover:bg-brand-900/30"
                onClick={() => setIsLensModalOpen(true)}
              >
                Customize Strap / Warranty / Gift Box
              </Button>
            </div>

            <LensSelectionModal
              isOpen={isLensModalOpen}
              onClose={() => setIsLensModalOpen(false)}
              onSelect={handleLensSelect}
              productType={product?.type || 'analog-watches'}
            />
          </div>


          <div className="border-t border-slate-200 dark:border-slate-700 pt-6 mt-6" />
        </motion.div >
      </div >

      {/* Sticky Mobile Action Bar */}
      {
        !loading && product && (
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
        )
      }

      {
        !loading && product && (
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
                      : 'No reviews yet. Be the first to review this watch.'}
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
                          placeholder="How is the finish, comfort, and timekeeping accuracy?"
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
                      Please sign in to share your experience with this timepiece.
                    </p>
                  )}
                </div>
              </div>
            </section>
          </>
        )
      }
    </PageTransition >
  );
};
