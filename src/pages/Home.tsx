
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Star, Truck, ShieldCheck, Zap, User, RefreshCcw, ScanFace } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { PageTransition, staggerContainer, staggerItem } from '../components/PageTransition';
import { Skeleton } from '../components/Skeleton';
import { HomeCategoryGrid } from '../components/HomeCategoryGrid';
import { Product } from '../types';
import { api, endpoints } from '../services/api';
import { fetchProductsWithCache } from '../services/productService';

export const Home: React.FC = () => {
  const [trendingProducts, setTrendingProducts] = useState<Product[]>([]);
  const [loadingTrending, setLoadingTrending] = useState(true);
  const [refreshingTrending, setRefreshingTrending] = useState(false);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);

  useEffect(() => {
    const title = 'OptiStyle India | Premium Eyewear, Sunglasses & Free Eye Test';
    const description =
      'Discover OptiStyle, India’s leading online optical store for premium eyeglasses, sunglasses, and contact lenses. Book a free eye test today and explore our wide range of trendy frames and advanced lens technology.';
    const url = 'https://optistyle-india.vercel.app/';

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

  return (
    <PageTransition className="w-full">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center bg-slate-50 dark:bg-slate-900 overflow-hidden transition-colors duration-300">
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
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col-reverse md:flex-row items-center gap-12">
          
          {/* Text Content */}
          <div className="w-full md:w-1/2 z-10 pt-10 md:pt-0">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="inline-flex items-center gap-2 bg-white dark:bg-slate-800 px-4 py-1.5 rounded-full shadow-sm border border-slate-200 dark:border-slate-700 mb-8"
            >
                <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></span>
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 uppercase tracking-widest">Premium Eyewear</span>
            </motion.div>
            
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white mb-6 leading-[1.1] font-heading"
            >
              Vision,<br />
              <span className="text-brand-600 dark:text-brand-400">Refined.</span>
            </motion.h1>
            
            <motion.p 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="text-lg text-slate-600 dark:text-slate-300 mb-10 leading-relaxed max-w-lg font-light"
            >
              Experience the perfect blend of style and clarity. Precision-crafted lenses, premium Italian acetate frames, and honest Indian prices.
            </motion.p>
            

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="mt-10"
            >
              <Link 
                to="/eye-test"
                className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 text-lg font-bold text-white transition-all duration-300 bg-brand-600 rounded-xl shadow-lg shadow-brand-600/20 hover:bg-brand-700 hover:shadow-brand-600/40 hover:-translate-y-1 active:scale-95 group"
              >
                <ScanFace className="w-6 h-6 mr-3" />
                Free Eye Test
                <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-12 flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400 font-medium"
            >
                <div className="flex -space-x-3">
                    {[1,2,3].map(i => (
                        <div key={i} className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 border-2 border-white dark:border-slate-800 flex items-center justify-center overflow-hidden shadow-sm">
                           <User className="w-5 h-5 text-slate-400 dark:text-slate-500" />
                        </div>
                    ))}
                </div>
                <div className="flex flex-col">
                   <div className="flex gap-0.5 text-yellow-500 mb-0.5">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <Star className="w-3.5 h-3.5 fill-current" />
                   </div>
                   <p className="text-xs">Trusted by Customers</p>
                </div>
            </motion.div>
          </div>

          {/* Hero Image */}
          <div className="w-full md:w-1/2 relative h-[50vh] md:h-[700px] flex justify-center items-center">
             <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4, duration: 0.8, ease: "easeOut" }}
                className="relative z-10 w-full max-w-md aspect-[3/4] bg-slate-200 dark:bg-slate-800 rounded-[2rem] overflow-hidden shadow-2xl shadow-slate-200 dark:shadow-slate-900/50"
             >
                 <img 
                    src="https://images.unsplash.com/photo-1548142813-c348350df52b?q=80&w=989&auto=format&fit=crop"
                    alt="Man wearing stylish glasses"
                    loading="eager"
                    className="w-full h-full object-cover scale-105 hover:scale-100 transition-transform duration-[1.5s]"
                 />
                 {/* Glass Badge */}
                 <motion.div 
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 1, duration: 0.5 }}
                    className="absolute bottom-8 left-8 right-8 bg-white/10 dark:bg-black/20 backdrop-blur-xl border border-white/20 dark:border-white/10 p-5 rounded-2xl shadow-xl"
                 >
                    <p className="text-sm font-medium text-white/90">"The quality is comparable to luxury brands that cost 5x more. OptiStyle is a game changer."</p>
                    <div className="mt-3 flex items-center gap-2">
                       <div className="w-6 h-6 rounded-full bg-white/20"></div>
                       <p className="text-xs font-bold text-white uppercase tracking-wide">Verified Buyer</p>
                    </div>
                 </motion.div>
             </motion.div>
          </div>
        </div>
      </section>

      {/* Value Props - Minimalist */}
      <section className="py-24 bg-white dark:bg-slate-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            variants={staggerContainer}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12"
          >
            {[
              { icon: ShieldCheck, title: "1 Year Warranty", desc: "Comprehensive coverage on frames and lens coating quality." },
              { icon: Zap, title: "Express Delivery", desc: "Priority shipping partners ensure your glasses arrive in 3-5 days." },
              { icon: Truck, title: "14-Day Returns", desc: "No questions asked. If it doesn't fit perfectly, send it back." }
            ].map((feature, i) => (
              <motion.div variants={staggerItem} key={i} className="flex flex-col items-start p-6 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                <div className="w-12 h-12 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl flex items-center justify-center mb-6 shadow-lg shadow-slate-900/20 dark:shadow-white/10">
                  <feature.icon className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 font-heading">{feature.title}</h3>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* SEO Content Expansion */}
      <section className="py-20 bg-slate-50 dark:bg-slate-950/50 border-y border-slate-200 dark:border-slate-800 transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center md:text-left">
          <div className="prose prose-lg dark:prose-invert mx-auto md:mx-0 max-w-none">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6 font-heading text-center">
              Your Premier Destination for Quality Eyewear in India
            </h2>
            <p className="text-slate-600 dark:text-slate-300 mb-8 leading-relaxed text-center">
              Welcome to <strong>OptiStyle India</strong>, where vision meets fashion. As a leading <strong>optical store</strong>, we are dedicated to providing you with the finest selection of <strong>eyewear</strong> that combines durability, comfort, and style. Whether you are looking for sophisticated work glasses, trendy weekend frames, or protective computer glasses, our collection is curated to suit every face shape and lifestyle.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mt-12 text-left">
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 font-heading flex items-center gap-2">
                  <ScanFace className="w-5 h-5 text-brand-600" />
                  Comprehensive Eye Testing
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                  Clear vision starts with an accurate diagnosis. We offer professional <strong>eye testing</strong> services to ensure your prescription is up-to-date. Our advanced vision screening helps detect refractive errors early, ensuring you get the perfect power for your <strong>lenses and frames</strong>. Don't compromise on your eye health; book a free eye test with us today.
                </p>
              </div>
              
              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 font-heading flex items-center gap-2">
                  <RefreshCcw className="w-5 h-5 text-brand-600" />
                  Premium Lenses & Frames
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                  We believe that great eyewear is built on two pillars: precision lenses and durable frames. Our inventory includes high-index lenses, blue-light blocking technology, and photochromic options. Paired with our handcrafted acetate and metal frames, OptiStyle delivers a complete <strong>eyewear</strong> solution that stands the test of time.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 font-heading flex items-center gap-2">
                  <User className="w-5 h-5 text-brand-600" />
                  Customer-Centric Optical Store
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                  At OptiStyle, your satisfaction is our priority. Unlike a traditional offline <strong>optical store</strong>, we offer the convenience of home try-ons (virtual), detailed size guides, and transparent pricing. Experience the ease of buying glasses online with our hassle-free 14-day return policy and 1-year warranty on all products.
                </p>
              </div>

              <div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 font-heading flex items-center gap-2">
                  <Zap className="w-5 h-5 text-brand-600" />
                  Fast & Reliable Delivery
                </h3>
                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                  We understand the urgency of clear vision. Our logistics partners ensure that your customized <strong>lenses and frames</strong> are delivered safely to your doorstep within 3-5 business days. Track your order every step of the way and enjoy unboxing your new look with OptiStyle.
                </p>
              </div>
            </div>

            {/* Additional SEO Content Blocks */}
            <div className="mt-16 space-y-12 text-left border-t border-slate-200 dark:border-slate-800 pt-12">
              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 font-heading">
                  Why Regular Eye Testing is Crucial for Your Vision Health
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                  Many people overlook the importance of a routine <strong>eye test</strong>, often waiting until they experience significant vision problems. However, comprehensive eye exams are about more than just updating your prescription. They are a vital check-up for the overall health of your eyes. At OptiStyle, our partner <strong>optical store</strong> locations and home-visit specialists use state-of-the-art equipment to screen for early signs of conditions like glaucoma, cataracts, and macular degeneration.
                </p>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Regular screening is especially important for children and seniors. For working professionals, our <strong>eye testing</strong> focuses on detecting digital eye strain caused by prolonged screen time. By catching these issues early, we can recommend the right <strong>eyewear</strong> solutions, such as blue-light filtering lenses or anti-fatigue glasses, to protect your vision for the long term.
                </p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 font-heading">
                  Choosing the Perfect Lenses and Frames
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                  Selecting the right pair of glasses is an art that balances aesthetics with functionality. When browsing our <strong>optical store</strong>, consider your face shape—round faces often look best with square or rectangular frames, while angular faces are softened by round or oval <strong>lenses and frames</strong>. Our virtual try-on feature helps you experiment with different styles from the comfort of your home.
                </p>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Beyond style, the quality of your lenses defines your visual experience. We offer a wide range of lens options, including high-index lenses for strong prescriptions, polycarbonate lenses for active lifestyles, and progressive lenses for multifocal correction. All our <strong>eyewear</strong> comes with essential coatings like anti-glare, scratch resistance, and UV protection as standard, ensuring you get the best value without hidden costs.
                </p>
              </div>

              <div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-4 font-heading">
                  The OptiStyle Advantage: More Than Just an Optical Store
                </h3>
                <p className="text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                  In a crowded market of online retailers, OptiStyle stands out by bridging the gap between premium quality and affordability. We source our materials directly from manufacturers, cutting out the middlemen to pass the savings on to you. This allows us to offer Italian acetate frames and precision-engineered lenses at prices that are significantly lower than traditional brick-and-mortar <strong>optical stores</strong>.
                </p>
                <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                  Our commitment extends beyond the sale. With our dedicated customer support, easy returns, and warranty coverage, buying <strong>eyewear</strong> online is risk-free. Whether you need a simple reading glass or complex prescription sunglasses, OptiStyle is your trusted partner for all your vision needs. Explore our collection today and see the world with renewed clarity.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Grid */}
      <HomeCategoryGrid />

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
                <motion.div variants={staggerItem} key={index} className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm border border-slate-200 dark:border-slate-700 h-full flex flex-col">
                  <Skeleton className="aspect-[5/4] w-full" variant="rectangular" />
                  <div className="p-6 space-y-4">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/3" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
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
                  <Link to={`/product/${product.id}`} className="group block h-full">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-slate-200 dark:border-slate-700 h-full flex flex-col group-hover:-translate-y-1">
                      <div className="aspect-[5/4] bg-slate-100 dark:bg-slate-700 relative overflow-hidden">
                        <img 
                          src={product.image} 
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                        {product.price < 1300 && (
                            <div className="absolute top-4 left-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm text-slate-900 dark:text-white text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-sm">
                                Best Seller
                            </div>
                        )}
                      </div>
                      <div className="p-6 flex-1 flex flex-col">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white font-heading group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">{product.name}</h3>
                            <span className="text-lg font-bold text-slate-900 dark:text-white">₹{product.price}</span>
                        </div>
                        <p className="text-slate-400 dark:text-slate-500 text-xs mb-6 uppercase tracking-wider">{product.shape} · {product.category}</p>
                        
                        <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-sm font-medium text-brand-600 dark:text-brand-400 opacity-0 group-hover:opacity-100 transition-opacity transform translate-y-2 group-hover:translate-y-0">
                          <span>View Details</span>
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))
            )}
          </motion.div>
        </div>
      </section>

      {recentProducts.length > 0 && !loadingRecent && (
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
              {recentProducts.map(product => (
                <motion.div variants={staggerItem} key={product.id}>
                  <Link to={`/product/${product.id}`} className="group block h-full">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-slate-200 dark:border-slate-700 h-full flex flex-col group-hover:-translate-y-1">
                      <div className="aspect-[5/4] bg-slate-100 dark:bg-slate-700 relative overflow-hidden">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      </div>
                      <div className="p-5 flex-1 flex flex-col">
                        <h3 className="text-sm font-bold text-slate-900 dark:text-white font-heading mb-1 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                          {product.name}
                        </h3>
                        <p className="text-[11px] text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-4">
                          {product.shape} · {product.category}
                        </p>
                        <span className="mt-auto text-base font-bold text-slate-900 dark:text-white">
                          ₹{product.price}
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>
      )}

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
    </PageTransition>
  );
};
