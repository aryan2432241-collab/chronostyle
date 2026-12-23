
import React from 'react';
import { WifiOff, RefreshCw, Home } from 'lucide-react';
import { motion } from 'framer-motion';

export const OfflineFallback: React.FC = () => {
    const handleRetry = () => {
        window.location.reload();
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 text-center">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="max-w-md w-full bg-white dark:bg-slate-900 rounded-3xl p-8 shadow-xl border border-slate-100 dark:border-slate-800"
            >
                <div className="w-20 h-20 bg-brand-50 dark:bg-brand-900/30 rounded-full flex items-center justify-center mx-auto mb-6">
                    <WifiOff className="w-10 h-10 text-brand-600 dark:text-brand-400" />
                </div>

                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-3 font-heading">
                    You're Offline
                </h1>

                <p className="text-slate-600 dark:text-slate-400 mb-8 leading-relaxed">
                    It looks like you've lost your connection. Don't worry, some parts of ChronoStyle are still available offline, but this page requires an active connection.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button
                        onClick={handleRetry}
                        className="flex items-center justify-center gap-2 bg-brand-600 hover:bg-brand-700 text-white font-bold py-3.5 px-6 rounded-xl transition-all active:scale-95 shadow-lg shadow-brand-200 dark:shadow-none"
                    >
                        <RefreshCw className="w-5 h-5" />
                        Retry
                    </button>

                    <a
                        href="/#/"
                        className="flex items-center justify-center gap-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold py-3.5 px-6 rounded-xl transition-all active:scale-95"
                    >
                        <Home className="w-5 h-5" />
                        Go Home
                    </a>
                </div>

                <div className="mt-8 pt-8 border-t border-slate-100 dark:border-slate-800">
                    <p className="text-xs text-slate-400 dark:text-slate-500 italic">
                        Once you're back online, everything will work perfectly again.
                    </p>
                </div>
            </motion.div>
        </div>
    );
};
