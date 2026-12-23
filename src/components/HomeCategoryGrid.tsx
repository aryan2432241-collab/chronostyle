import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, endpoints } from '../services/api';
import { HomeCategory } from '../types';
import { DEFAULT_HOME_CATEGORIES } from '../constants';
import { Skeleton } from './Skeleton';

const isWatchCategory = (cat: HomeCategory) => {
  const link = (cat.link || '').toLowerCase();
  return (
    cat.active &&
    Boolean(cat.image) &&
    (link.includes('luxury-watches') || link.includes('analog-watches') || link.includes('digital-watches'))
  );
};

export const HomeCategoryGrid: React.FC = () => {
  const [categories, setCategories] = useState<HomeCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await api.get(endpoints.content.homeCategories);
        const apiCats = Array.isArray(res.data) ? (res.data as HomeCategory[]) : [];
        const validWatchCats = apiCats.filter(isWatchCategory);
        setCategories(validWatchCats.length > 0 ? validWatchCats : DEFAULT_HOME_CATEGORIES);
      } catch {
        setCategories(DEFAULT_HOME_CATEGORIES);
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  if (loading) {
    return (
      <section className="py-12 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Skeleton className="h-8 w-64 mb-8" />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {[1,2,3,4,5,6,7,8].map(i => <Skeleton key={i} className="aspect-square rounded-xl" />)}
            </div>
        </div>
      </section>
    );
  }

  const activeCategories = categories.filter(c => c.active);

  if (activeCategories.length === 0) return null;

  return (
    <section className="py-16 bg-white dark:bg-slate-900 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white mb-3 font-heading">Shop by Category</h2>
            <p className="text-slate-500 dark:text-slate-400">Explore luxury, analog, and digital timepieces crafted for every wrist.</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
          {activeCategories.map((category) => (
            <motion.div
              key={category.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="relative group overflow-hidden rounded-2xl shadow-sm hover:shadow-md transition-all"
            >
              <Link to={category.link} className="block aspect-[4/3] relative">
                <div className="absolute inset-0 bg-slate-200 dark:bg-slate-800 animate-pulse" />
                {category.image ? (
                    <img
                        src={category.image}
                        alt={category.title}
                        className="w-full h-full object-cover relative z-10 transition-transform duration-500 group-hover:scale-110"
                        loading="lazy"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-800 text-slate-400 relative z-10">
                        <span className="text-xs">No Image</span>
                    </div>
                )}

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent z-20 opacity-80 group-hover:opacity-90 transition-opacity" />

                {/* Text */}
                <div className="absolute bottom-0 left-0 p-4 z-30 w-full">
                  <h3 className="text-white font-bold text-lg md:text-xl drop-shadow-md">{category.title}</h3>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
