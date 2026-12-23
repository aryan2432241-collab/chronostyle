import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'white' | '3d';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  children?: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = "inline-flex items-center justify-center rounded-xl font-heading font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none disabled:cursor-not-allowed";

  const variants = {
    primary: "bg-brand-600 text-white hover:bg-brand-700 focus:ring-brand-500 shadow-sm hover:shadow-brand-600/30",
    secondary: "bg-slate-900 text-white hover:bg-slate-800 focus:ring-slate-900 shadow-sm hover:shadow-slate-900/30 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-200 dark:focus:ring-white",
    outline: "border-2 border-slate-200 bg-transparent hover:bg-slate-50 text-slate-900 hover:border-slate-400 focus:ring-slate-400 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800 dark:hover:border-slate-500",
    ghost: "bg-transparent hover:bg-slate-100 text-slate-700 hover:text-brand-600 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-brand-400",
    danger: "bg-red-50 text-red-600 hover:bg-red-100 border border-red-100 focus:ring-red-500 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900/30 dark:hover:bg-red-900/30",
    white: "bg-white text-slate-950 hover:bg-slate-100 focus:ring-white shadow-sm",
    "3d": "bg-slate-950 text-white border border-slate-700 border-b-[4px] border-b-brand-600 active:border-b active:translate-y-[3px] hover:bg-slate-900 dark:bg-white dark:text-slate-950 dark:border-b-brand-600 dark:hover:bg-slate-100 transition-all shadow-xl"
  };

  const sizes = {
    sm: "h-10 px-4 text-xs uppercase tracking-wide", // Increased from h-9
    md: "h-12 px-6 text-sm", // Increased from h-11
    lg: "h-14 px-8 text-base font-bold"
  };

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      whileHover={{
        scale: disabled || loading ? 1 : 1.02,
        boxShadow: variant === 'primary' && !disabled && !loading
          ? "0 0 20px rgba(220, 38, 38, 0.35)" // Subtle crimson glow
          : variant === 'secondary' && !disabled && !loading
            ? "0 0 20px rgba(10, 10, 11, 0.4)"
            : undefined,
        transform: variant === '3d' ? 'none' : undefined // Let CSS handle 3d transform
      }}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={loading || disabled}
      onPointerDown={() => {
        // Add haptic feedback for "Tactile" feel on mobile
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate(10); // Short 10ms tap
        }
      }}
      {...props}
    >
      {loading && (
        <Loader2 className="animate-spin -ml-1 mr-2 h-4 w-4" />
      )}
      {children}
    </motion.button>
  );
};