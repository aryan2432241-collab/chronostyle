
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X, User, Watch, MessageSquare } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useSystem } from '../context/SystemContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Logo } from './Logo';
import { ThemeToggle } from './ThemeToggle';
import { NotificationBell } from './NotificationBell';

export const Navbar: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { state, dispatch } = useCart();
  const { settings } = useSystem();
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Shop', path: '/shop' },
    { name: 'Luxury Watches', path: '/shop?type=luxury-watches' },
    { name: 'Analog Watches', path: '/shop?type=analog-watches' },
    { name: 'Digital Watches', path: '/shop?type=digital-watches' },
    { name: 'About', path: '/about' },
  ];

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {settings.bannerMessage && (
        <div className="bg-slate-950 dark:bg-black text-white border-b border-brand-600/60 text-center py-2 px-4 text-xs md:text-sm font-semibold tracking-wide relative z-50 shadow-sm">
          {settings.bannerMessage}
        </div>
      )}
      <nav className={`sticky top-0 z-50 transition-all duration-500 font-sans py-3 ${scrolled
        ? 'bg-white/85 dark:bg-slate-950/85 backdrop-blur-md border-b border-slate-200 dark:border-white/10 shadow-md'
        : 'bg-transparent border-b border-transparent'
        }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-12">

            {/* SINGLE LOGO SOURCE */}
            <Link to="/" className="group flex-shrink-0">
              <Logo animated size="md" variant="full" />
            </Link>

            {/* Desktop Nav */}
            <div className="hidden md:flex space-x-6 items-center">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="relative text-sm font-medium transition-colors hover:text-brand-600 py-2 group"
                >
                  <span className={location.pathname === link.path ? 'text-brand-600 font-bold' : 'text-slate-600 dark:text-slate-300'}>
                    {link.name}
                  </span>
                  <span className={`absolute bottom-0 left-0 w-full h-0.5 bg-brand-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left ${location.pathname === link.path ? 'scale-x-100' : ''}`}></span>
                </Link>
              ))}
            </div>

            {/* Icons & Actions */}
            <div className="flex items-center space-x-2 sm:space-x-4">

              <NotificationBell />
              <ThemeToggle />

              <Link to="/profile" className="text-slate-500 hover:text-brand-600 transition-colors p-2 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800 rounded-full">
                <User className="w-5 h-5" />
              </Link>

              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => dispatch({ type: 'TOGGLE_CART' })}
                className="relative text-slate-700 hover:text-brand-600 transition-colors bg-slate-50 p-2.5 rounded-full hover:bg-brand-50 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <ShoppingBag className="w-5 h-5" />
                <AnimatePresence>
                  {state.items.length > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      className="absolute -top-1 -right-1 bg-brand-600 text-white text-[10px] font-bold h-4 w-4 flex items-center justify-center rounded-full ring-2 ring-white"
                    >
                      {state.items.reduce((acc, i) => acc + i.quantity, 0)}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>

              <button
                className="md:hidden text-slate-700 dark:text-slate-200 p-3 -mr-2 active:bg-slate-100 dark:active:bg-slate-800 rounded-full transition-colors"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                aria-label="Toggle Menu"
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setIsMobileMenuOpen(false)}
                className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] md:hidden"
              />
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: "spring", stiffness: 80, damping: 15, mass: 1 }}
                className="fixed inset-y-0 left-0 w-[85%] max-w-sm bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl z-[70] shadow-2xl md:hidden overflow-y-auto border-r border-slate-100 dark:border-slate-800"
              >
                {/* Brand Gradient Overlay - Subtle Authenticity */}
                <div className="absolute inset-0 bg-gradient-to-b from-brand-50/50 via-transparent to-brand-50/30 dark:from-brand-900/10 dark:via-transparent dark:to-brand-900/20 pointer-events-none" />

                <div className="flex flex-col h-full relative z-10">
                  <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-slate-800">
                    <Logo size="md" />
                    <button
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="p-2 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="flex-1 py-6 px-4 space-y-2">
                    {navLinks.map((link) => (
                      <Link
                        key={link.name}
                        to={link.path}
                        onClick={() => setIsMobileMenuOpen(false)}
                        className={`block px-5 py-4 text-lg font-medium rounded-xl transition-all active:scale-98 ${location.pathname === link.path
                          ? 'bg-brand-50 text-brand-600 dark:bg-brand-900/20 dark:text-brand-400 font-bold shadow-sm'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                          }`}
                      >
                        {link.name}
                      </Link>
                    ))}

                    <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800 space-y-4">
                      <Link
                        to="/shop?type=luxury-watches"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center justify-center gap-2 px-4 py-3.5 text-base font-bold text-white bg-brand-600 dark:bg-brand-500 rounded-xl shadow-lg shadow-brand-200 dark:shadow-none active:scale-95 transition-transform"
                      >
                        <Watch className="w-5 h-5" /> Luxury Watches
                      </Link>
                      <Link
                        to="/contact"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center justify-center gap-2 px-4 py-3.5 text-base font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 rounded-xl active:scale-95 transition-transform"
                      >
                        <MessageSquare className="w-5 h-5" /> Support
                      </Link>
                    </div>
                  </div>

                  <div className="p-6 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 text-center relative overflow-hidden">
                    {/* Watermark */}
                    <Logo variant="icon" className="absolute -bottom-6 -right-6 w-32 h-32 opacity-[0.03] rotate-12 pointer-events-none text-slate-900 dark:text-white" />
                    <p className="text-xs text-slate-400 dark:text-slate-500 relative z-10">
                      © {new Date().getFullYear()} ChronoStyle. <br /> Crafted for timeless precision.
                    </p>
                  </div>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </nav >
    </>
  );
};
