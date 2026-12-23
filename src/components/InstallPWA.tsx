import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Rocket, X, Zap, Smartphone, Check, Watch, Download } from 'lucide-react';

export const InstallPWA: React.FC = () => {
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [isInstalled, setIsInstalled] = useState(false);

    useEffect(() => {
        // Listen for the PWA install event
        const handler = (e: any) => {
            e.preventDefault();
            setDeferredPrompt(e);

            // Check if already dismissed this session
            const hasDismissed = sessionStorage.getItem('pwa-popup-dismissed');

            // Show after a small delay to not be jarring
            if (!hasDismissed) {
                const timer = setTimeout(() => setIsVisible(true), 3000);
                return () => clearTimeout(timer);
            }
        };

        window.addEventListener('beforeinstallprompt', handler);

        // Check if app is already installed
        if (window.matchMedia('(display-mode: standalone)').matches) {
            setIsInstalled(true);
        }

        return () => window.removeEventListener('beforeinstallprompt', handler);
    }, []);

    const handleInstall = async () => {
        if (!deferredPrompt) return;

        deferredPrompt.prompt();

        const { outcome } = await deferredPrompt.userChoice;

        if (outcome === 'accepted') {
            setIsVisible(false);
        }

        setDeferredPrompt(null);
    };

    const handleDismiss = () => {
        setIsVisible(false);
        sessionStorage.setItem('pwa-popup-dismissed', 'true');
    };

    if (!isVisible || isInstalled) return null;

    return (
        <AnimatePresence>
            {isVisible && (
                <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center pointer-events-none p-4 sm:p-0">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={handleDismiss}
                        className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto"
                    />

                    {/* Levitating Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 100, scale: 0.9 }}
                        animate={{
                            opacity: 1,
                            y: [0, -15, 0],
                            scale: 1
                        }}
                        exit={{ opacity: 0, y: 100, scale: 0.9 }}
                        transition={{
                            y: {
                                duration: 6,
                                repeat: Infinity,
                                ease: "easeInOut" // Smooth levitation
                            },
                            default: { duration: 0.5, ease: "backOut" }
                        }}
                        className="relative w-full max-w-sm bg-slate-950/90 backdrop-blur-xl border border-white/15 rounded-3xl p-6 shadow-[0_0_50px_-12px_rgba(220,38,38,0.45)] pointer-events-auto overflow-hidden"
                    >
                        {/* Subtle Crimson & Platinum Glow Accents */}
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-[2px] bg-gradient-to-r from-transparent via-brand-600 to-transparent opacity-80 blur-[1px]" />
                        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1/3 h-[2px] bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-60 blur-[1px]" />

                        <button
                            onClick={handleDismiss}
                            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors p-1"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex flex-col items-center text-center space-y-5">
                            {/* Floating App Icon */}
                            <motion.div
                                animate={{ y: [0, -8, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                                className="w-20 h-20 bg-gradient-to-br from-brand-500 to-brand-700 rounded-2xl shadow-xl flex items-center justify-center relative group"
                            >
                                <div className="absolute inset-0 bg-white/20 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                                <Watch className="w-10 h-10 text-white drop-shadow-md" />
                                {/* Orbiting Dot */}
                                <div className="absolute -inset-1 rounded-2xl border border-white/20 opacity-50 animate-[spin_10s_linear_infinite]" />
                            </motion.div>

                            <div className="space-y-2">
                                <h2 className="text-2xl font-bold text-white tracking-tight font-heading">
                                    Experience <br />
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-brand-500">
                                        ChronoStyle
                                    </span>
                                </h2>
                                <p className="text-slate-400 text-sm leading-relaxed max-w-[260px] mx-auto">
                                    Get instant access, faster performance, and an app-like experience — right on your home screen.
                                </p>
                            </div>

                            <button
                                onClick={handleInstall}
                                className="w-full group relative flex items-center justify-center gap-3 bg-brand-600 hover:bg-brand-500 text-white font-bold py-4 rounded-full transition-all duration-300 shadow-lg shadow-brand-600/25 overflow-hidden"
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 translate-x-[-200%] group-hover:animate-[shimmer_1.5s_infinite]" />
                                <Download className="w-5 h-5 group-hover:-translate-y-1 group-hover:translate-x-1 transition-transform" />
                                <span>Add to Home Screen</span>
                            </button>

                            <button
                                onClick={handleDismiss}
                                className="text-xs font-semibold text-slate-500 hover:text-slate-300 tracking-wider uppercase transition-colors"
                            >
                                Maybe Later
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
