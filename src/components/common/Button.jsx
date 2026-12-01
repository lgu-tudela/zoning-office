import React from 'react';

const VARIANT_CLASSES = {
  primary:
    'bg-forest-800 text-white hover:bg-forest-700 focus-visible:ring-forest-600 shadow-sm',
  secondary:
    'bg-white text-forest-800 border border-forest-300 hover:bg-forest-50 focus-visible:ring-forest-600',
  accent:
    'bg-gold-400 text-forest-950 hover:bg-gold-300 focus-visible:ring-gold-500 font-semibold shadow-sm',
  danger:
    'bg-red-700 text-white hover:bg-red-600 focus-visible:ring-red-600 shadow-sm',
  ghost:
    'bg-transparent text-slate-700 hover:bg-slate-100 focus-visible:ring-slate-400',
};

const SIZE_CLASSES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
