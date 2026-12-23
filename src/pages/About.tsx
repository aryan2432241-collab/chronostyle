import React from 'react';
import { PageTransition } from '../components/PageTransition';
import { motion } from 'framer-motion';
import { ShieldCheck, Heart, Watch, Users, Award, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { SEO } from '../components/SEO';

export const About: React.FC = () => {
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
    <PageTransition className="w-full bg-white dark:bg-slate-900 transition-colors duration-300">
      <SEO 
        title="About ChronoStyle | Our Story & Mission"
        description="Learn about ChronoStyle India - our mission to bring authentic luxury watches, classic analog watches, and rugged digital watches to everyone at honest prices."
        url="/about"
      />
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
              Redefining <span className="text-brand-600 dark:text-brand-400">Timeless Luxury</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto leading-relaxed">
              We believe great horology belongs on every wrist. ChronoStyle curates authentic luxury, analog, and digital watches without traditional showroom markups.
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
                src="https://images.unsplash.com/photo-1547996160-81dfa63595aa?q=80&w=1000&auto=format&fit=crop" 
                alt="Precision mechanical watch movement" 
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
                For decades, fine wristwatches have been locked behind steep retail markups and limited showroom access. Collectors and everyday wearers alike deserved better transparency and value.
              </p>
              <p className="text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
                ChronoStyle works directly with trusted watchmakers and partners to deliver sapphire-crystal luxury automatics, refined analog classics, and shock-resistant digital watches straight to your door.
              </p>
              
              <div className="grid grid-cols-2 gap-6">
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-brand-600/10 rounded-lg text-brand-600 dark:text-brand-500">
                        <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">100% Authentic</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Certified movements &amp; warranty cards.</p>
                    </div>
                </div>
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-green-50 dark:bg-green-900/20 rounded-lg text-green-600 dark:text-green-400">
                        <Heart className="w-5 h-5" />
                    </div>
                    <div>
                        <h4 className="font-bold text-slate-900 dark:text-white text-sm">Collector Care</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Dedicated watch support &amp; servicing.</p>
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
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-4 font-heading">Why ChronoStyle?</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
              We're redefining how India discovers and collects fine wristwatches.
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
              { icon: Watch, title: "Precision Movements", desc: "Swiss-grade automatics, Japanese quartz analog, and shockproof digital modules." },
              { icon: Award, title: "Curated Design", desc: "Luxury, classic, and sport styles selected for everyday comfort and lasting appeal." },
              { icon: Users, title: "Collector Community", desc: "Trusted by first-time buyers and seasoned horology enthusiasts across India." },
              { icon: Truck, title: "Insured Delivery", desc: "Tamper-proof watch packaging delivered to 25,000+ pincodes nationwide." }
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
          <h2 className="text-3xl md:text-4xl font-bold mb-6 font-heading">Ready to find your next timepiece?</h2>
          <p className="text-slate-300 mb-10 text-lg">
            Join thousands of watch enthusiasts who trust ChronoStyle for luxury, analog, and digital watches.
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
