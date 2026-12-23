
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Star, Truck, ShieldCheck, Zap, User, RefreshCcw, Watch, Mail, Quote, Award, Tag, Check, Gem } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../components/Button';
import { PageTransition, staggerContainer, staggerItem } from '../components/PageTransition';
import { Skeleton } from '../components/Skeleton';
import { HomeCategoryGrid } from '../components/HomeCategoryGrid';
import { Product } from '../types';
import { api, endpoints, getWishlist, toggleWishlist } from '../services/api';
import { fetchProductsWithCache } from '../services/productService';
import { useAuth } from '../context/AuthContext';
import { ProductCard } from '../components/ProductCard';
import { ProductCardSkeleton } from '../components/ProductCardSkeleton';
import { Image } from '../components/Image';
import { SEO } from '../components/SEO';
import { FaceScanModal } from '../components/FaceScanModal';
import { HeroScene } from '../components/3d/HeroScene';
import { TiltCard } from '../components/3d/TiltCard';
import { useNotification } from '../context/NotificationContext';

export const Home: React.FC = () => {
  const { user } = useAuth();
  const { addNotification } = useNotification();
  const navigate = useNavigate();
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [loadingTrending, setLoadingTrending] = useState(true);
  const [refreshingTrending, setRefreshingTrending] = useState(false);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);
  const [showFaceScan, setShowFaceScan] = useState(false);
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setSubscribing(true);
    // Simulate API call
    setTimeout(() => {
      setSubscribing(false);
      addNotification('success', 'Welcome to the club! You are now subscribed.');
      setEmail('');
    }, 1500);
  };

  useEffect(() => {
    const fetchTrending = async (silent: boolean) => {
      if (silent) {
        setRefreshingTrending(true);
      } else {
        setLoadingTrending(true);
      }

      try {
        const products = await fetchProductsWithCache();
        const luxury = products.filter(p => p.type === 'luxury-watches').slice(0, 2);
        const analog = products.filter(p => p.type === 'analog-watches').slice(0, 2);
        const digital = products.filter(p => p.type === 'digital-watches').slice(0, 2);
        const featured = [...luxury, ...analog, ...digital];
        setTrendingProducts(featured.length > 0 ? featured : products.slice(0, 6));
      } catch (error) {
        setTrendingProducts([]);
      } finally {
        setLoadingTrending(false);
        setRefreshingTrending(false);
      }
    };

    fetchTrending(false);
  }, []);

  useEffect(() => {
    const key = 'chronostyle_recent_products';
    try {
      const saved = typeof window !== 'undefined' ? localStorage.getItem(key) : null;
      if (!saved) {
        setRecentProducts([]);
        setLoadingRecent(false);
        return;
      }
      const ids = JSON.parse(saved) as string[] | null;
      if (!ids || ids.length === 0) {
        setRecentProducts([]);
        setLoadingRecent(false);
        return;
      }

      const fetchRecent = async () => {
        try {
          const products = await fetchProductsWithCache();
          const map = new Map(products.map((p: Product) => [p.id, p]));
          const ordered = ids
            .map(id => map.get(id))
            .filter((p): p is Product => Boolean(p));
          setRecentProducts(ordered);
        } catch (error) {
          setRecentProducts([]);
        } finally {
          setLoadingRecent(false);
        }
      };

      fetchRecent();
    } catch {
      setRecentProducts([]);
      setLoadingRecent(false);
    }
  }, []);

  const handleStartFaceScan = () => {
    if (!user) {
      navigate('/login');
      return;
    }
    setShowFaceScan(true);
  };

  const handleRefreshTrending = async () => {
    setRefreshingTrending(true);
    try {
      const products = await fetchProductsWithCache(true);
      const luxury = products.filter(p => p.type === 'luxury-watches').slice(0, 2);
      const analog = products.filter(p => p.type === 'analog-watches').slice(0, 2);
      const digital = products.filter(p => p.type === 'digital-watches').slice(0, 2);
      const featured = [...luxury, ...analog, ...digital];
      setTrendingProducts(featured.length > 0 ? featured : products.slice(0, 6));
    } catch {
      setTrendingProducts([]);
    } finally {
      setRefreshingTrending(false);
    }
  };

  useEffect(() => {
    if (!user) {
      setWishlistIds([]);
      return;
    }
    getWishlist().then(items => setWishlistIds(items.map(p => p.id))).catch(() => { });
  }, [user]);

  const handleToggleWishlist = async (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    if (!user) return;
    try {
      const result = await toggleWishlist(id);
      setWishlistIds(result.productIds);
    } catch { }
  };

  return (
    <PageTransition className="w-full">
      <SEO
        title="ChronoStyle | Luxury, Analog & Digital Watches in India"
        description="Shop authentic luxury watches, classic analog timepieces, and rugged digital watches online with AI style recommendations and fast insured delivery across India."
        url="/"
      />
      {/* Hero Section */}
      <section className="relative min-h-[90dvh] flex items-center bg-slate-50 dark:bg-slate-900 overflow-hidden transition-colors duration-300 py-12 md:py-0">
        {/* Abstract Shapes */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.5 }}
            transition={{ duration: 2 }}
            className="absolute -top-[20%] -right-[10%] w-[800px] h-[800px] bg-brand-600/10 dark:bg-brand-600/15 rounded-full blur-3xl"
          ></motion.div>
          <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-white dark:from-slate-950 to-transparent"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col-reverse md:flex-row items-center gap-8 md:gap-12">

          {/* Text Content */}
          <div className="w-full md:w-1/2 z-10 text-center md:text-left">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 1.0, ease: "easeOut" }}
              className="inline-flex items-center gap-2 bg-white dark:bg-slate-800 px-3 py-1 rounded-full shadow-sm border border-slate-200 dark:border-slate-700 mb-6 md:mb-8"
            >
              <span className="w-2 h-2 rounded-full bg-brand-600 animate-pulse"></span>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-widest">Luxury • Analog • Digital</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 1.0, ease: "easeOut" }}
              className="text-4xl xs:text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white mb-4 md:mb-6 leading-[1.1] font-heading tracking-tight"
            >
              Define Every Moment with <span className="text-brand-600 dark:text-brand-400">ChronoStyle</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 1.0, ease: "easeOut" }}
              className="text-base md:text-lg text-slate-600 dark:text-slate-300 mb-8 md:mb-10 leading-relaxed max-w-lg mx-auto md:mx-0"
            >
              Timeless. Precise. Iconic. Explore curated luxury automatics, refined analog classics, and rugged digital watches crafted to elevate every wrist.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 1.0, ease: "easeOut" }}
              className="flex flex-col xs:flex-row gap-3 justify-center md:justify-start"
            >
              <Link
                to="/shop"
                className="inline-flex items-center justify-center px-8 py-4 text-base md:text-lg font-bold text-white transition-all duration-300 bg-slate-950 dark:bg-white dark:text-slate-950 rounded-xl shadow-lg hover:bg-brand-600 dark:hover:bg-brand-600 dark:hover:text-white active:scale-95 group w-full xs:w-auto"
              >
                Shop Watches
                <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/shop?type=luxury-watches"
                className="inline-flex items-center justify-center px-8 py-4 text-base md:text-lg font-bold text-slate-950 dark:text-white transition-all duration-300 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 border-b-[3px] border-b-brand-600 rounded-xl hover:border-brand-600 active:translate-y-[2px] shadow-lg w-full xs:w-auto"
              >
                <Gem className="w-5 h-5 mr-2 text-brand-600" />
                Luxury Series
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-8 md:mt-12 flex items-center justify-center md:justify-start gap-4 text-sm text-slate-500 dark:text-slate-400 font-medium"
            >
              <div className="flex -space-x-3">
                {[1, 2, 3].map(i => (
                  <div key={i} className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 border-2 border-white dark:border-slate-800 flex items-center justify-center overflow-hidden shadow-sm">
                    <User className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                  </div>
                ))}
              </div>
              <div className="flex flex-col text-left">
                <div className="flex gap-0.5 text-yellow-500 mb-0.5">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <Star className="w-3.5 h-3.5 fill-current" />
                </div>
                <p className="text-xs">Trusted by many Customers</p>
              </div>
            </motion.div>
          </div>

          <div className="w-full md:w-1/2 relative h-[45vh] md:h-[700px] flex justify-center items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 1.2, ease: "easeOut" }}
              className="relative z-10 w-full max-w-[280px] xs:max-w-xs md:max-w-md aspect-[3/4] bg-slate-200 dark:bg-slate-800 rounded-[2rem] overflow-hidden shadow-2xl shadow-slate-200 dark:shadow-slate-900/50"
            >
              <Image
                src="https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=1000&auto=format&fit=crop"
                alt="Luxury wristwatch on dark slate"
                loading="eager"
                className="w-full h-full object-cover scale-105"
              />

              {/* Floating Element - HIDDEN on mobile for viewability */}
              <div className="absolute bottom-6 left-6 right-6 hidden sm:block">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: [0, -10, 0] }}
                  transition={{
                    opacity: { delay: 1, duration: 0.5 },
                    y: { delay: 1, duration: 4, repeat: Infinity, ease: "easeInOut" }
                  }}
                >
                  <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md p-4 rounded-xl shadow-lg border border-white/20">
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                      &quot;The craftsmanship rivals Swiss boutiques that cost 5x more. ChronoStyle is my go-to for timepieces.&quot;
                    </p>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-green-500/20 flex items-center justify-center">
                        <Check className="w-3 h-3 text-green-600" />
                      </div>
                      <span className="text-xs font-bold text-slate-900 dark:text-white tracking-wider">VERIFIED BUYER</span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>



      {/* Categories Grid */}
      <HomeCategoryGrid />

      {/* AI Style Recommendation Section */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-slate-900 to-slate-800 text-white relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-600/15 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-white/5 rounded-full blur-3xl opacity-50"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-12 md:gap-16">
            <div className="w-full md:w-1/2 text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20 mb-6 md:mb-8">
                <Watch className="w-4 h-4 text-brand-400" />
                <span className="text-xs font-bold uppercase tracking-widest text-brand-100">AI Watch Matcher</span>
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 md:mb-6 font-heading leading-tight">Find Your Signature Timepiece</h2>
              <p className="text-base md:text-lg text-slate-300 mb-8 leading-relaxed max-w-xl mx-auto md:mx-0">
                Torn between a luxury automatic, a refined analog classic, or a rugged digital watch? Our style matcher pairs your wrist profile and occasion with the ideal case shape and movement.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <Button size="lg" className="w-full sm:w-auto bg-brand-600 text-white hover:bg-brand-700 border-none shadow-lg shadow-brand-600/20 py-4 h-auto text-base" onClick={handleStartFaceScan}>
                  <Watch className="w-5 h-5 mr-2" />
                  Launch Style Matcher
                </Button>
                <Link to="/shop?type=luxury-watches" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto border-slate-600 text-white hover:bg-white/10 hover:border-white py-4 h-auto text-base">
                    Browse Luxury
                  </Button>
                </Link>
              </div>
              <p className="mt-6 text-xs md:text-sm text-slate-400">
                *Privacy focused. Your photos are processed locally and never stored.
              </p>
            </div>
            <div className="w-full md:w-1/2 mt-8 md:mt-0 hidden md:block">
              <div className="relative aspect-square max-w-[320px] md:max-w-md mx-auto">
                {/* Abstract Watch Matcher UI Representation */}
                <div className="absolute inset-0 border-2 border-dashed border-white/20 rounded-full animate-[spin_10s_linear_infinite] hidden md:block"></div>
                <div className="absolute inset-4 border border-white/10 rounded-full animate-[spin_15s_linear_infinite_reverse] hidden md:block"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-48 h-48 md:w-64 md:h-64 bg-gradient-to-tr from-brand-600 to-white/20 rounded-full opacity-20 blur-xl animate-pulse"></div>
                  <Watch className="w-24 h-24 md:w-32 md:h-32 text-white/80" />
                </div>

                {/* Floating Cards */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-4 right-0 md:top-10 md:-right-4 bg-white text-slate-900 p-3 md:p-4 rounded-xl shadow-xl max-w-[160px] z-20 hidden md:block"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <span className="text-xs font-bold">Best Match</span>
                  </div>
                  <p className="text-xs font-medium">Chronograph 40mm</p>
                  <p className="text-[10px] text-slate-500">98% Compatibility</p>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute bottom-4 left-0 md:bottom-10 md:-left-4 bg-white text-slate-900 p-3 md:p-4 rounded-xl shadow-xl max-w-[160px] z-20 hidden md:block"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <Watch className="w-3 h-3 text-brand-600" />
                    <span className="text-xs font-bold">Style Profile</span>
                  </div>
                  <p className="text-xs font-medium">Classic &amp; Luxury</p>
                  <div className="w-full bg-slate-100 h-1 mt-2 rounded-full overflow-hidden">
                    <div className="bg-brand-600 w-[85%] h-full"></div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2 font-heading">Trending Now</h2>
              <p className="text-slate-500 dark:text-slate-400">Curated selections for the modern individual.</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleRefreshTrending}
                className="hidden sm:inline-flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500 hover:text-slate-600 dark:hover:text-slate-300"
              >
                <RefreshCcw
                  className={`w-3 h-3 ${refreshingTrending ? 'animate-spin' : ''}`}
                />
                <span>{refreshingTrending ? 'Refreshing' : 'Refresh'}</span>
              </button>
              <Link
                to="/shop"
                className="text-brand-600 font-bold text-sm hover:text-brand-800 flex items-center group transition-colors"
              >
                View All Collection
                <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {loadingTrending ? (
              [...Array(6)].map((_, index) => (
                <motion.div variants={staggerItem} key={index} className="h-full">
                  <ProductCardSkeleton className="h-full" />
                </motion.div>
              ))
            ) : trendingProducts.length === 0 ? (
              <motion.div
                variants={staggerItem}
                className="col-span-1 md:col-span-2 lg:col-span-3 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 flex items-center justify-center text-center"
              >
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  No products available yet. Please check back soon.
                </p>
              </motion.div>
            ) : (
              trendingProducts.map((product) => (
                <motion.div variants={staggerItem} key={product.id}>
                  <TiltCard>
                    <ProductCard
                      product={product}
                      wishlistIds={wishlistIds}
                      onToggleWishlist={handleToggleWishlist}
                      className="h-full"
                      priority={true}
                    />
                  </TiltCard>
                </motion.div>
              ))
            )}
          </motion.div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 font-heading">What Our Customers Say</h2>
            <p className="text-slate-500 dark:text-slate-400">Join the ChronoStyle collector community.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: "Rahul Sharma", role: "Architect", text: "Ordered the Aurelius automatic luxury watch — the sapphire glass and sweeping seconds hand look breathtaking on the wrist." },
              { name: "Priya Patel", role: "Fashion Designer", text: "The minimalist analog collection has refined dials and genuine leather straps that rival European designer brands." },
              { name: "Vikram Singh", role: "Fitness Coach", text: "My waterproof digital watch arrived in 3 days. Accurate stopwatch, crisp backlight, and built like a tank for daily workouts." }
            ].map((testimonial, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="bg-slate-50 dark:bg-slate-800 p-8 rounded-2xl relative"
              >
                <Quote className="w-8 h-8 text-brand-200 dark:text-brand-900 absolute top-6 right-6" />
                <div className="flex gap-1 text-yellow-400 mb-4">
                  {[...Array(5)].map((_, j) => <Star key={j} className="w-4 h-4 fill-current" />)}
                </div>
                <p className="text-slate-700 dark:text-slate-300 mb-6 italic leading-relaxed">"{testimonial.text}"</p>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">{testimonial.name}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{testimonial.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {
        (recentProducts.length > 0 || loadingRecent) && (
          <section className="py-24 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-700 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between items-end mb-12">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-2 font-heading">
                    Recently viewed
                  </h2>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">
                    Pick up where you left off. Watches you recently explored.
                  </p>
                </div>
                <Link
                  to="/shop"
                  className="text-brand-600 dark:text-brand-400 font-bold text-sm hover:text-brand-800 dark:hover:text-brand-300 flex items-center group transition-colors"
                >
                  Continue shopping
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              <motion.div
                variants={staggerContainer}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '-50px' }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
              >
                {loadingRecent ? (
                  [...Array(4)].map((_, i) => (
                    <ProductCardSkeleton key={i} className="h-full" />
                  ))
                ) : (
                  recentProducts.map(product => (
                    <motion.div variants={staggerItem} key={product.id}>
                      <TiltCard>
                        <ProductCard
                          product={product}
                          wishlistIds={wishlistIds}
                          onToggleWishlist={handleToggleWishlist}
                          className="h-full"
                        />
                      </TiltCard>
                    </motion.div>
                  ))
                )}
              </motion.div>
            </div>
          </section>
        )
      }

      <section className="py-24 bg-slate-900 dark:bg-black transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
            <div>
              <h2 className="text-3xl font-bold text-white mb-3 font-heading">
                From the ChronoStyle journal
              </h2>
              <p className="text-slate-300 text-sm max-w-2xl">
                Expert guides on horology, picking the right case size for your wrist, and maintaining luxury, analog, and digital watches.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                id: 'blog_1',
                tag: 'Buying guide',
                title: 'Luxury vs Analog vs Digital: choosing the right watch for every occasion',
                excerpt:
                  'From boardroom meetings to weekend trails, discover how to build a versatile three-watch collection that covers every moment.',
              },
              {
                id: 'blog_2',
                tag: 'Horology 101',
                title: 'Automatic mechanical vs quartz: what powers your timepiece?',
                excerpt:
                  'Understand the engineering difference between self-winding luxury movements and precision quartz watches before you invest.',
              },
              {
                id: 'blog_3',
                tag: 'Watch care',
                title: 'How to protect sapphire crystal, leather straps, and water resistance',
                excerpt:
                  'Simple daily habits to preserve the finish, accuracy, and resale value of your favorite wristwatches for decades.',
              },
            ].map(post => (
              <article
                key={post.id}
                className="bg-slate-800/60 dark:bg-slate-800/40 border border-slate-700 dark:border-slate-800 rounded-2xl p-6 flex flex-col h-full"
              >
                <p className="text-[11px] font-semibold uppercase tracking-widest text-brand-500 mb-2">
                  {post.tag}
                </p>
                <h3 className="text-lg font-bold text-white mb-3">
                  {post.title}
                </h3>
                <p className="text-sm text-slate-300 flex-1">
                  {post.excerpt}
                </p>
                <span className="mt-4 inline-flex items-center text-xs font-semibold text-brand-400">
                  Coming soon on ChronoStyle Journal
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-24 bg-slate-950 dark:bg-black text-white relative overflow-hidden border-y border-brand-600/30">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(220,38,38,0.12),transparent_60%)]"></div>
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <Mail className="w-12 h-12 mx-auto mb-6 text-brand-500" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4 font-heading">Stay in the Loop</h2>

          <p className="text-slate-300 mb-8 max-w-lg mx-auto">
            Subscribe to our newsletter for exclusive offers, horology tips, and new watch drops. Get 10% off your first order!
          </p>
          <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto" onSubmit={handleSubscribe}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-6 py-4 rounded-xl bg-white/5 border border-white/20 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-600 backdrop-blur-sm disabled:opacity-50"
              required
              disabled={subscribing}
            />
            <Button size="lg" variant="primary" className="font-bold shadow-lg" type="submit" loading={subscribing}>
              {subscribing ? 'Joining...' : 'Subscribe'}
            </Button>
          </form>
          <p className="text-slate-500 text-xs mt-4">
            Unsubscribe at any time.
          </p>
        </div>
      </section>

      {/* Value Props - Minimalist (Moved to Footer Up) */}
      <section className="py-24 bg-white dark:bg-slate-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12"
          >
            {[
              { icon: Tag, title: "Honest Pricing", desc: "Direct-to-collector model with zero luxury boutique markups." },
              { icon: Award, title: "Authentic Craftsmanship", desc: "Sapphire crystal, 316L steel & precision movements backed by warranty." },
              { icon: Zap, title: "Fast Insured Delivery", desc: "Priority insured shipping. Get your timepiece in 3-5 days." },
              { icon: ShieldCheck, title: "Trusted Watch Store", desc: "Loved by watch enthusiasts across India." }
            ].map((feature, i) => (
              <motion.div variants={staggerItem} key={i} className="flex flex-col items-start p-6 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-slate-700">
                <div className="w-12 h-12 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl flex items-center justify-center mb-6 shadow-lg shadow-slate-900/20 dark:shadow-white/10">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 font-heading">{feature.title}</h3>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed text-sm">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <FaceScanModal isOpen={showFaceScan} onClose={() => setShowFaceScan(false)} />
    </PageTransition >
  );
};