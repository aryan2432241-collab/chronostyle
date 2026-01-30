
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
  const [selectedVisionType, setSelectedVisionType] = useState<VisionType | null>(null);
  const [isLensModalOpen, setIsLensModalOpen] = useState(false);
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);



  // Update selected lens logic
  useEffect(() => {
    if (!product) return;

    if (product.type === 'contact-lenses') {
      const powerOption = LENS_OPTIONS.find(o => o.id === 'single_vision') || LENS_OPTIONS[1];
      setSelectedLens(powerOption);
      setSelectedLensPackage(null);
      setSelectedVisionType(null); // Contacts don't use this flow yet
    } else {
      // Default to Frame Only
      const frameOnlyType = VISION_TYPES.find(v => v.id === 'frame_only');
      const frameOnlyPkg = frameOnlyType?.packages[0];

      if (frameOnlyPkg && frameOnlyType) {
        setSelectedLensPackage(frameOnlyPkg);
        setSelectedVisionType(frameOnlyType);
        // Sync with old state for compatibility until Cart is fully refactored
        setSelectedLens(frameOnlyPkg);
      }
    }
  }, [product]);

  // Handle Modal Selection
  const handleLensSelect = (pkg: LensPackage, vision: VisionType) => {
    setSelectedLensPackage(pkg);
    setSelectedVisionType(vision);
    setSelectedLens(pkg); // Sync compatibility

    setIsLensModalOpen(false);
  };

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
        selectedLensPackage,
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
        selectedLensPackage,
        prescriptionMethod === 'upload' ? prescriptionFile : null,
        prescriptionMethod === 'manual' ? manualPrescription : null
      );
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
        description={product ? product.description : 'View product details and specifications at OptiStyle.'}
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
            {product?.type === 'contact-lenses' ? (
              /* KEEP EXISTING CONTACT LENS LOGIC */
              <>
                <h3 className="font-bold text-slate-900 dark:text-white">Select Power</h3>
                <div className="p-4 rounded-xl border border-brand-600 bg-brand-50 dark:bg-brand-900/20 dark:border-brand-400">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-900 dark:text-white">Enter Power Details</span>
                  </div>
                </div>
              </>
            ) : (
              /* NEW LENSKART STYLE FLOW */
              <>
                <h3 className="font-bold text-slate-900 dark:text-white">Lens Package</h3>

                {/* Selected Package Display */}
                <div className="p-4 rounded-xl border-2 border-brand-600 bg-brand-50/30 dark:border-brand-500 dark:bg-brand-900/10">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white text-lg">
                        {selectedLensPackage?.name || 'Frame Only'}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400 text-sm">
                        {selectedLensPackage?.description}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-brand-600 dark:text-brand-400 text-lg">
                        {selectedLensPackage?.price ? `+₹${selectedLensPackage.price}` : 'Free'}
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
                    Change Lens Package
                  </Button>
                </div>

                <LensSelectionModal
                  isOpen={isLensModalOpen}
                  onClose={() => setIsLensModalOpen(false)}
                  onSelect={handleLensSelect}
                  productType={product?.type || 'eyeglasses'}
                />
              </>
            )}

            {/* Prescription Section - Only show if purely Frame Only is NOT selected (or if user explicit wants it) 
                Actually, 'Frame Only' (pkg price 0) usually means no prescription.
                But 'Zero Power' also has price > 0.
                Let's hide Prescription inputs if 'frame_only' package is selected.
            */}
            {/* Prescription Section */}
            <AnimatePresence>
              {!loading && (
                product?.type === 'contact-lenses' ||
                (selectedVisionType && selectedVisionType.id !== 'frame_only' && selectedVisionType.id !== 'zero_power')
              ) && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-4 pt-2">
                      <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        <button
                          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${prescriptionMethod === 'upload'
                            ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          onClick={() => setPrescriptionMethod('upload')}
                        >
                          Upload Photo
                        </button>
                        <button
                          className={`flex-1 py-2 text-sm font-medium rounded-md transition-colors ${prescriptionMethod === 'manual'
                            ? 'bg-white dark:bg-slate-600 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                            }`}
                          onClick={() => setPrescriptionMethod('manual')}
                        >
                          Enter Manually
                        </button>
                      </div>

                      {prescriptionMethod === 'upload' ? (
                        <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 text-center hover:border-brand-500 dark:hover:border-brand-400 transition-colors">
                          <input
                            type="file"
                            id="prescription-upload"
                            className="hidden"
                            accept="image/*,.pdf"
                            onChange={(e) => setPrescriptionFile(e.target.files?.[0] || null)}
                          />
                          <label htmlFor="prescription-upload" className="cursor-pointer block">
                            {prescriptionFile ? (
                              <div className="flex items-center justify-center gap-2 text-green-600 dark:text-green-400 font-medium">
                                <Check className="w-5 h-5" />
                                <span className="truncate max-w-[200px]">{prescriptionFile.name}</span>
                              </div>
                            ) : (
                              <div className="space-y-2">
                                {/* Assuming CloudUpload or similar icon is available, using generic text/icon if not sure */}
                                <div className="mx-auto w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                                  {/* Using Check because I saw it imported, safer than guessing Upload */}
                                  <span className="text-2xl text-slate-400">↑</span>
                                </div>
                                <p className="text-sm font-medium text-slate-900 dark:text-white">
                                  Click to upload prescription
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  JPG, PNG or PDF
                                </p>
                              </div>
                            )}
                          </label>
                        </div>
                      ) : (
                        <div className="space-y-4 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl">
                          <div className="grid grid-cols-[1fr_repeat(4,1fr)] gap-2 text-xs font-semibold text-slate-500 dark:text-slate-400 text-center mb-1">
                            <div className="text-left pl-2">Eye</div>
                            <div>SPH</div>
                            <div>CYL</div>
                            <div>AXIS</div>
                            <div>ADD</div>
                          </div>

                          {/* Right Eye */}
                          <div className="grid grid-cols-[1fr_repeat(4,1fr)] gap-2 items-center">
                            <span className="font-bold text-sm text-slate-900 dark:text-white pl-2">Right (OD)</span>
                            {['sph', 'cyl', 'axis', 'add'].map((field) => (
                              <input
                                key={`right-${field}`}
                                type="text"
                                placeholder="0.00"
                                className="w-full px-2 py-1.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg text-center dark:bg-slate-800 dark:text-white focus:ring-1 focus:ring-brand-500"
                                value={manualPrescription.rightEye[field as keyof typeof manualPrescription.rightEye]}
                                onChange={(e) => setManualPrescription(prev => ({
                                  ...prev,
                                  rightEye: { ...prev.rightEye, [field]: e.target.value }
                                }))}
                              />
                            ))}
                          </div>

                          {/* Left Eye */}
                          <div className="grid grid-cols-[1fr_repeat(4,1fr)] gap-2 items-center">
                            <span className="font-bold text-sm text-slate-900 dark:text-white pl-2">Left (OS)</span>
                            {['sph', 'cyl', 'axis', 'add'].map((field) => (
                              <input
                                key={`left-${field}`}
                                type="text"
                                placeholder="0.00"
                                className="w-full px-2 py-1.5 text-sm border border-slate-200 dark:border-slate-700 rounded-lg text-center dark:bg-slate-800 dark:text-white focus:ring-1 focus:ring-brand-500"
                                value={manualPrescription.leftEye[field as keyof typeof manualPrescription.leftEye]}
                                onChange={(e) => setManualPrescription(prev => ({
                                  ...prev,
                                  leftEye: { ...prev.leftEye, [field]: e.target.value }
                                }))}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-lg flex gap-3 items-start">
                        <div className="mt-0.5 text-blue-600 dark:text-blue-400">ℹ</div>
                        <p className="text-xs text-blue-700 dark:text-blue-300">
                          Don't have your prescription handy? You can skip this and provide it later to our support team over WhatsApp.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
            </AnimatePresence>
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
        )
      }
    </PageTransition >
  );
};
