
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, ShoppingBag, Watch, User, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';

export const MobileBottomNav: React.FC = () => {
    const location = useLocation();

    const navItems = [
        { icon: Home, label: 'Home', path: '/' },
        { icon: ShoppingBag, label: 'Shop', path: '/shop' },
        { icon: Watch, label: 'Luxury', path: '/shop?type=luxury-watches' },
        { icon: User, label: 'Profile', path: '/profile' },
        { icon: MessageSquare, label: 'Contact', path: '/contact' },
    ];

    // Don't show on admin routes
    if (location.pathname.startsWith('/admin')) return null;

    return (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 px-4 pb-6 pt-2 pointer-events-none">
            <motion.div
                initial={{ y: 100 }}
                animate={{ y: 0 }}
                className="max-w-md mx-auto bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border border-white/20 dark:border-white/5 shadow-[0_-8px_30px_rgb(0,0,0,0.12)] rounded-3xl pointer-events-auto flex items-center justify-around py-3 px-2"
            >
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    const Icon = item.icon;

                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className="relative flex flex-col items-center justify-center py-1 px-3 min-w-[64px]"
                        >
                            {isActive && (
                                <motion.div
                                    layoutId="nav-bg"
                                    className="absolute inset-0 bg-brand-50 dark:bg-brand-900/30 rounded-2xl -z-10"
                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                />
                            )}
                            <Icon
                                className={`w-6 h-6 mb-1 transition-colors duration-300 ${isActive ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400 dark:text-slate-500'
                                    }`}
                            />
                            <span
                                className={`text-[10px] font-bold tracking-tight transition-colors duration-300 ${isActive ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400 dark:text-slate-500'
                                    }`}
                            >
                                {item.label}
                            </span>
                            {isActive && (
                                <motion.div
                                    layoutId="nav-dot"
                                    className="absolute -bottom-1 w-1 h-1 bg-brand-600 dark:bg-brand-400 rounded-full"
                                />
                            )}
                        </NavLink>
                    );
                })}
            </motion.div>
        </nav>
    );
};
