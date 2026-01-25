import React, { useEffect } from 'react';
import { PageTransition } from '../components/PageTransition';
import { motion } from 'framer-motion';
import { ShieldCheck, Heart, Eye, Users, Award, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';

export const About: React.FC = () => {
  useEffect(() => {
    const title = 'About OptiStyle | Our Story & Mission';
    const description =
      'Learn about OptiStyle India - our mission to provide affordable, premium eyewear to everyone. Discover our journey, values, and commitment to quality vision.';
    const url = 'https://optistyle.com/about';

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

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <PageTransition className="w-full">
      {/* Hero Section */}
      <section className="relative py-20 bg-slate-50 dark:bg-slate-900 overflow-hidden transition-colors duration-300">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-brand-100/50 dark:bg-brand-900/10 rounded-full blur-3xl opacity-60"></div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block py-1 px-3 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 text-sm font-semibold mb-4">
              Our Story
            </span>
            <h1 className="text-4xl md:text-6xl font-bold text-slate-900 dark:text-white mb-6 font-heading">
              Democratizing <span className="text-brand-600 dark:text-brand-400">Premium Eyewear</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              We believe that clear vision is a right, not a luxury. OptiStyle was born from a simple idea: high-quality glasses shouldn't cost a fortune.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 bg-white dark:bg-slate-950 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative rounded-2xl overflow-hidden shadow-2xl aspect-[4/3]"
            >
              <img 
                src="https://images.unsplash.com/photo-1591076482161-42ce6da69f67?q=80&w=1000&auto=format&fit=crop" 
                alt="Crafting eyewear" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                <p className="text-white font-medium italic">"Precision in every detail."</p>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-6 font-heading">Our Mission</h2>
              <p className="text-slate-600 dark:text-slate-300 mb-6 leading-relaxed">
                In India, millions suffer from poor vision simply because quality eyewear is inaccessible or overpriced. Traditional opticians mark up frames by 10x-20x. 
              </p>
              <p className="text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
                OptiStyle cuts out the middlemen. We design in-house and sell directly to you. This allows us to offer Italian-acetate frames and precision-engineered lenses at a fraction of the market price, without compromising on quality.
              </p>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-blue-600 dark:text-blue-400">
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">Quality First</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Certified lenses & durable frames.</p>
                    </div>
                </div>
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg text-green-600 dark:text-green-400">
                        <Heart className="w-5 h-5" />
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">Customer Love</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">10,000+ happy eyes and counting.</p>
                    </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values Grid */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 font-heading">Why OptiStyle?</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
              We're not just selling glasses; we're changing the way India sees.
            </p>
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
          >
            {[
              { icon: Eye, title: "Vision Clarity", desc: "Advanced lens technology with blue-cut and anti-glare options." },
              { icon: Award, title: "Premium Design", desc: "Trendy styles inspired by global fashion, crafted for Indian faces." },
              { icon: Users, title: "Community First", desc: "For every 10 pairs sold, we donate 1 pair to someone in need." },
              { icon: Truck, title: "Pan-India Reach", desc: "Delivering to 25,000+ pincodes across the country." }
            ].map((item, index) => (
              <motion.div 
                key={index} 
                variants={itemVariants}
                className="bg-white dark:bg-slate-800 p-8 rounded-2xl shadow-sm hover:shadow-md transition-shadow border border-slate-100 dark:border-slate-700"
              >
                <div className="w-12 h-12 bg-brand-50 dark:bg-brand-900/20 text-brand-600 dark:text-brand-400 rounded-xl flex items-center justify-center mb-6">
                  <item.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-3">{item.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-slate-900 dark:bg-black text-white text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 font-heading">Ready to see the difference?</h2>
          <p className="text-slate-300 mb-10 text-lg">
            Join thousands of satisfied customers who have upgraded their vision with OptiStyle.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/shop">
              <Button size="lg" className="w-full sm:w-auto px-10">
                Shop Now
              </Button>
            </Link>
            <Link to="/contact">
              <Button variant="outline" size="lg" className="w-full sm:w-auto px-10 border-slate-600 text-white hover:bg-slate-800 hover:text-white">
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </PageTransition>
  );
};
