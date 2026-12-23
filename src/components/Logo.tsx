import React from 'react';
import { motion } from 'framer-motion';
import { brandLogo, brandName } from '../config/brand';

interface LogoProps {
  variant?: 'full' | 'icon';
  color?: 'dark' | 'light' | 'brand';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animated?: boolean;
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'full',
  color = 'dark',
  size = 'md',
  animated = false,
  className = ''
}) => {
  const sizeConfig = {
    sm: { img: 'w-7 h-7', text: 'text-base', gap: 'gap-2', dot: 'w-1 h-1' },
    md: { img: 'w-9 h-9', text: 'text-lg', gap: 'gap-2.5', dot: 'w-1.5 h-1.5' },
    lg: { img: 'w-11 h-11', text: 'text-2xl', gap: 'gap-3', dot: 'w-1.5 h-1.5' },
    xl: { img: 'w-16 h-16', text: 'text-3xl', gap: 'gap-4', dot: 'w-2 h-2' }
  }[size];

  const primaryTextClass = {
    dark: 'text-slate-950 dark:text-white',
    light: 'text-white',
    brand: 'text-brand-600'
  }[color];

  const secondaryTextClass = {
    dark: 'text-slate-500 dark:text-slate-400',
    light: 'text-slate-300',
    brand: 'text-brand-400'
  }[color];

  const emblem = (
    <img
      src={brandLogo}
      alt={`${brandName} Emblem`}
      className={`${sizeConfig.img} object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]`}
    />
  );

  return (
    <div className={`flex items-center ${sizeConfig.gap} select-none font-heading ${className}`}>
      {animated ? (
        <motion.div
          whileHover={{ rotate: 15, scale: 1.08 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className="flex items-center justify-center"
        >
          {emblem}
        </motion.div>
      ) : (
        <div className="flex items-center justify-center">
          {emblem}
        </div>
      )}

      {variant === 'full' && (
        <span className={`inline-flex items-baseline leading-none uppercase tracking-[0.14em] ${sizeConfig.text}`}>
          <span className={`font-extrabold ${primaryTextClass}`}>CHRONO</span>
          <span className={`font-light ${secondaryTextClass}`}>STYLE</span>
          <span className={`${sizeConfig.dot} ml-1 rounded-full bg-brand-600 inline-block shrink-0`} aria-hidden="true" />
        </span>
      )}
    </div>
  );
};
