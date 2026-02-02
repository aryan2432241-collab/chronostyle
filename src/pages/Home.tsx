
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Star, Truck, ShieldCheck, Zap, User, RefreshCcw, ScanFace, Mail, Quote, Award, Tag, Eye, Check, Banknote } from 'lucide-react';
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
        setTrendingProducts(products.slice(0, 3));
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
    const key = 'optistyle_recent_products';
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
      const products = await fetchProductsWithCache();
      setTrendingProducts(products.slice(0, 3));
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
        title="OptiStyle | Affordable Eyewear & Online Eye Test in India"
        description="Shop prescription glasses, computer glasses and sunglasses online with AI-powered style recommendations, vision screening and fast delivery across India."
        url="https://optistyle.com/"
      />
      {/* Hero Section */}
      <section className="relative min-h-[90dvh] flex items-center bg-slate-50 dark:bg-slate-900 overflow-hidden transition-colors duration-300 py-12 md:py-0">
        {/* Abstract Shapes */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.6 }}
            transition={{ duration: 2 }}
            className="absolute -top-[20%] -right-[10%] w-[800px] h-[800px] bg-blue-100/50 dark:bg-blue-900/20 rounded-full blur-3xl"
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
              <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
              <span className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-widest">Premium Eyewear</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 1.0, ease: "easeOut" }}
              className="text-4xl xs:text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white mb-4 md:mb-6 leading-[1.1] font-heading tracking-tight"
            >
              Style Your Vision with <span className="text-brand-600 dark:text-brand-400">OptiStyle</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 1.0, ease: "easeOut" }}
              className="text-base md:text-lg text-slate-600 dark:text-slate-300 mb-8 md:mb-10 leading-relaxed max-w-lg mx-auto md:mx-0"
            >
              Affordable. Premium. Fast. The smartest way to buy eyewear in India. Experience premium Italian acetate frames without the premium price tag.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 1.0, ease: "easeOut" }}
              className="flex flex-col xs:flex-row gap-3 justify-center md:justify-start"
            >
              <Link
                to="/shop"
                className="inline-flex items-center justify-center px-8 py-4 text-base md:text-lg font-bold text-white transition-all duration-300 bg-brand-600 rounded-xl shadow-lg shadow-brand-600/20 hover:bg-brand-700 hover:shadow-brand-600/40 active:scale-95 group w-full xs:w-auto"
              >
                Shop Now
                <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link
                to="/eye-test"
                className="inline-flex items-center justify-center px-8 py-4 text-base md:text-lg font-bold text-slate-900 transition-all duration-300 bg-yellow-400 border-b-[4px] md:border-b-[6px] border-yellow-600 rounded-xl hover:bg-yellow-300 active:border-b-0 active:translate-y-[4px] shadow-xl hover:shadow-yellow-400/30 active:shadow-none w-full xs:w-auto"
              >
                <Eye className="w-5 h-5 mr-2" />
                Free Test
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
                src="https://images.unsplash.com/photo-1548142813-c348350df52b?q=80&w=989&auto=format&fit=crop"
                alt="Man wearing stylish glasses"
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
                      &quot;The quality is comparable to luxury brands that cost 5x more. OptiStyle is a game changer.&quot;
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

      {/* AI Recommendation Section */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-slate-900 to-slate-800 text-white relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-500/20 rounded-full blur-3xl opacity-50"></div>
          <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-blue-500/20 rounded-full blur-3xl opacity-50"></div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="flex flex-col md:flex-row items-center gap-12 md:gap-16">
            <div className="w-full md:w-1/2 text-center md:text-left">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/20 mb-6 md:mb-8">
                <ScanFace className="w-4 h-4 text-brand-400" />
                <span className="text-xs font-bold uppercase tracking-widest text-brand-100">AI-Powered</span>
              </div>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-4 md:mb-6 font-heading leading-tight">Find Your Perfect Fit with AI</h2>
              <p className="text-base md:text-lg text-slate-300 mb-8 leading-relaxed max-w-xl mx-auto md:mx-0">
                Not sure which frame suits you? Our advanced AI analyzes your face shape and features to recommend frames that will look stunning on you.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                <Button size="lg" className="w-full sm:w-auto bg-brand-600 text-white hover:bg-brand-700 border-none shadow-lg shadow-brand-600/20 py-4 h-auto text-base" onClick={handleStartFaceScan}>
                  <ScanFace className="w-5 h-5 mr-2" />
                  Start Face Scan
                </Button>
                <Link to="/about" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto border-slate-600 text-white hover:bg-white/10 hover:border-white py-4 h-auto text-base">
                    Learn More
                  </Button>
                </Link>
              </div>
              <p className="mt-6 text-xs md:text-sm text-slate-400">
                *Privacy focused. Your photos are processed locally and never stored.
              </p>
            </div>
            <div className="w-full md:w-1/2 mt-8 md:mt-0 hidden md:block">
              <div className="relative aspect-square max-w-[320px] md:max-w-md mx-auto">
                {/* Abstract Face Scan UI Representation */}
                <div className="absolute inset-0 border-2 border-dashed border-white/20 rounded-full animate-[spin_10s_linear_infinite] hidden md:block"></div>
                <div className="absolute inset-4 border border-white/10 rounded-full animate-[spin_15s_linear_infinite_reverse] hidden md:block"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-48 h-48 md:w-64 md:h-64 bg-gradient-to-tr from-brand-600 to-blue-600 rounded-full opacity-20 blur-xl animate-pulse"></div>
                  <ScanFace className="w-24 h-24 md:w-32 md:h-32 text-white/80" />
                </div>

                {/* Floating Cards */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-4 right-0 md:top-10 md:-right-4 bg-white text-slate-900 p-3 md:p-4 rounded-xl shadow-xl max-w-[140px] md:max-w-[150px] z-20 hidden md:block"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                    <span className="text-xs font-bold">Match Found</span>
                  </div>
                  <p className="text-xs font-medium">Rectangular Frames</p>
                  <p className="text-[10px] text-slate-500">98% Compatibility</p>
                </motion.div>

                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                  className="absolute bottom-4 left-0 md:bottom-10 md:-left-4 bg-white text-slate-900 p-3 md:p-4 rounded-xl shadow-xl max-w-[140px] md:max-w-[150px] z-20 hidden md:block"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <ScanFace className="w-3 h-3 text-brand-600" />
                    <span className="text-xs font-bold">Face Shape</span>
                  </div>
                  <p className="text-xs font-medium">Oval Face</p>
                  <div className="w-full bg-slate-100 h-1 mt-2 rounded-full overflow-hidden">
                    <div className="bg-brand-600 w-[80%] h-full"></div>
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
              [...Array(3)].map((_, index) => (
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
            <p className="text-slate-500 dark:text-slate-400">Join the OptiStyle family.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: "Rahul Sharma", role: "Software Engineer", text: "I was skeptical about buying glasses online, but OptiStyle changed my mind. The Virtual Try-On was accurate, and the lenses are crystal clear." },
              { name: "Priya Patel", role: "Fashion Designer", text: "The frame quality matches high-end designer brands I've bought in Europe. Absolutely stunning collection at unbeatable prices." },
              { name: "Vikram Singh", role: "Student", text: "Got my Blue-Cut glasses in 3 days. My eye strain has reduced significantly. Highly recommend for anyone working on screens." }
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
                    Pick up where you left off. Frames you recently explored.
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
                From the OptiStyle blog
              </h2>
              <p className="text-slate-300 text-sm max-w-2xl">
                Practical tips on choosing frames, caring for your lenses, and keeping your eyes healthy in a digital-first world.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                id: 'blog_1',
                tag: 'Frame styling',
                title: 'How to choose eyeglass frames that match your face shape',
                excerpt:
                  'Round, square or heart-shaped face? Learn simple rules to pick frames that balance your features and feel comfortable all day.',
              },
              {
                id: 'blog_2',
                tag: 'Lens guide',
                title: 'Blue cut vs anti-glare vs photochromic: which lens is right for you?',
                excerpt:
                  'Understand the difference between popular lens upgrades so you invest in the protection that actually fits your lifestyle.',
              },
              {
                id: 'blog_3',
                tag: 'Eye health',
                title: 'Screen time, headaches and dry eyes: small changes that make a big difference',
                excerpt:
                  'Simple, science-backed habits to reduce digital eye strain when you work or study on laptops and mobiles all day.',
              },
            ].map(post => (
              <article
                key={post.id}
                className="bg-slate-800/60 dark:bg-slate-800/40 border border-slate-700 dark:border-slate-800 rounded-2xl p-6 flex flex-col h-full"
              >
                <p className="text-[11px] font-semibold uppercase tracking-widest text-sky-300 mb-2">
                  {post.tag}
                </p>
                <h3 className="text-lg font-bold text-white mb-3">
                  {post.title}
                </h3>
                <p className="text-sm text-slate-300 flex-1">
                  {post.excerpt}
                </p>
                <span className="mt-4 inline-flex items-center text-xs font-semibold text-sky-300">
                  Coming soon on OptiStyle Journal
                </span>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-24 bg-brand-600 dark:bg-brand-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <Mail className="w-12 h-12 mx-auto mb-6 opacity-80" />
          <h2 className="text-3xl md:text-4xl font-bold mb-4 font-heading">Stay in the Loop</h2>

          <p className="text-brand-100 mb-8 max-w-lg mx-auto">
            Subscribe to our newsletter for exclusive offers, style tips, and new arrival alerts. Get 10% off your first order!
          </p>
          <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto" onSubmit={handleSubscribe}>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              className="flex-1 px-6 py-4 rounded-xl bg-white/10 border border-white/20 text-white placeholder-brand-200 focus:outline-none focus:ring-2 focus:ring-white/50 backdrop-blur-sm disabled:opacity-50"
              required
              disabled={subscribing}
            />
            <Button size="lg" variant="white" className="text-brand-600 hover:text-brand-700 font-bold shadow-lg" type="submit" loading={subscribing}>
              {subscribing ? 'Joining...' : 'Subscribe'}
            </Button>
          </form>
          <p className="text-brand-200 text-xs mt-4">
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
              { icon: Tag, title: "Affordable", desc: "Direct-to-consumer model. No middleman markups." },
              { icon: Award, title: "Premium Quality", desc: "Italian acetate & certified lenses for superior clarity." },
              { icon: Zap, title: "Fast Delivery", desc: "Priority shipping. Get your glasses in 3-5 days." },
              { icon: ShieldCheck, title: "Trusted Brand", desc: " happy customers across India." }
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