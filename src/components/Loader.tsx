import React from 'react';
import { motion } from 'framer-motion';
import { Logo } from './Logo';

export const Loader: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div className={`flex justify-center items-center ${className}`}>
    <div className="animate-spin rounded-full h-8 w-8 border-2 border-slate-700 border-t-brand-600"></div>
  </div>
);

export const FullScreenLoader: React.FC = () => {
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-950 overflow-hidden">

      {/* Subtle Crimson Ambient Glow */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.15, 0.28, 0.15]
        }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-600/30 rounded-full blur-[120px] pointer-events-none"
      />

      <div className="relative z-10 flex flex-col items-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="bg-white p-8 rounded-3xl shadow-2xl shadow-black/60 border border-white/20"
        >
          <Logo variant="icon" size="xl" animated color="dark" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mt-8 text-center"
        >
          <div className="h-1 w-32 bg-slate-800 rounded-full overflow-hidden mx-auto">
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: '100%' }}
              transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
              className="w-full h-full bg-brand-600 rounded-full"
            />
          </div>
          <p className="mt-3 text-xs font-bold text-slate-400 uppercase tracking-[0.25em]">
            ChronoStyle
          </p>
        </motion.div>
      </div>
    </div>
  );
};
