import React from 'react';
import { Download, X } from 'lucide-react';
import { usePWA } from '../hooks/usePWA';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './Button';

export const InstallPrompt: React.FC = () => {
  const { isInstallable, installApp } = usePWA();
  const [dismissed, setDismissed] = React.useState(false);

  if (!isInstallable || dismissed) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 z-50 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 p-4"
      >
        <div className="flex items-start justify-between">
          <div className="flex gap-3">
            <div className="bg-brand-100 dark:bg-brand-900/30 p-2 rounded-lg">
              <Download className="w-6 h-6 text-brand-600 dark:text-brand-400" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white">Install App</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Install ChronoStyle for a better experience and offline access.
              </p>
            </div>
          </div>
          <button 
            onClick={() => setDismissed(true)}
            className="text-slate-400 hover:text-slate-500 dark:hover:text-slate-300"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="mt-4 flex gap-3">
          <Button size="sm" className="w-full" onClick={installApp}>
            Install Now
          </Button>
          <Button size="sm" variant="outline" className="w-full" onClick={() => setDismissed(true)}>
            Later
          </Button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
