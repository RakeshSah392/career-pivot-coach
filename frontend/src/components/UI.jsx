import React, { useState, useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';

export const Card = ({ children, className = '', hover = false }) => (
  <div
    className={`bg-white dark:bg-[#111113] border border-zinc-200/80 dark:border-white/[0.08] rounded-xl p-4 sm:p-6 shadow-[var(--shadow-card)] min-w-0 transition-colors duration-200 ${
      hover
        ? 'card-lift hover:border-zinc-300 dark:hover:border-white/[0.16]'
        : ''
    } ${className}`}
  >
    {children}
  </div>
);

export const Badge = ({ children, variant = 'primary', className = '' }) => {
  const variants = {
    primary:
      'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/10 dark:text-indigo-300 dark:border-indigo-500/30',
    success:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/30',
    warning:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30',
    danger:
      'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/30',
    neutral:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    purple:
      'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-500/10 dark:text-purple-300 dark:border-purple-500/30',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border tracking-wide transition-colors ${
        variants[variant] || variants.primary
      } ${className}`}
    >
      {children}
    </span>
  );
};

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  onClick,
  type = 'button',
  className = '',
  icon: Icon,
  title,
}) => {
  const base =
    'btn-tactile inline-flex items-center justify-center font-medium rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-[#09090B] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary:
      'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm focus:ring-indigo-500 active:bg-indigo-700',
    secondary:
      'bg-zinc-100 hover:bg-zinc-200/80 text-zinc-900 border border-zinc-200 dark:bg-zinc-800/90 dark:hover:bg-zinc-700/80 dark:text-zinc-100 dark:border-white/[0.08] focus:ring-zinc-500',
    outline:
      'bg-transparent hover:bg-zinc-100 text-zinc-700 border border-zinc-200 dark:hover:bg-white/[0.06] dark:text-zinc-200 dark:border-white/[0.1] focus:ring-indigo-500',
    success:
      'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm focus:ring-emerald-500',
    danger:
      'bg-rose-600 hover:bg-rose-500 text-white shadow-sm focus:ring-rose-500',
    ghost:
      'bg-transparent hover:bg-zinc-100 text-zinc-600 hover:text-zinc-900 dark:hover:bg-white/[0.06] dark:text-zinc-400 dark:hover:text-zinc-100 focus:ring-indigo-500',
  };

  const sizes = {
    sm: 'text-xs px-3 py-2 sm:py-1.5 min-h-[36px] sm:min-h-0 gap-1.5',
    md: 'text-sm px-4 py-2.5 sm:py-2 min-h-[42px] sm:min-h-0 gap-2',
    lg: 'text-base px-6 py-3 sm:py-2.5 min-h-[46px] gap-2.5',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      title={title}
      disabled={disabled || isLoading}
      className={`${base} ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
    >
      {isLoading ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Processing...</span>
        </>
      ) : (
        <>
          {Icon && <Icon className="w-4 h-4 shrink-0" />}
          {children}
        </>
      )}
    </button>
  );
};

export const ProgressBar = ({ progress = 0, color = 'indigo', className = '', animated = true }) => {
  const percentage = Math.max(0, Math.min(100, Math.round(progress)));

  const colors = {
    indigo: 'bg-indigo-600 dark:bg-indigo-500',
    emerald: 'bg-emerald-600 dark:bg-emerald-500',
    amber: 'bg-amber-500',
    rose: 'bg-rose-600 dark:bg-rose-500',
    purple: 'bg-purple-600 dark:bg-purple-500',
  };

  return (
    <div className={`w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden ${className}`}>
      <div
        className={`h-2.5 rounded-full transition-all duration-700 ease-out ${colors[color] || colors.indigo} ${
          animated && percentage > 0 && percentage < 100 ? 'progress-shimmer' : ''
        }`}
        style={{ width: `${percentage}%` }}
      />
    </div>
  );
};

export const Alert = ({ type = 'info', title, message, className = '' }) => {
  const styles = {
    info: 'bg-indigo-50 border-indigo-200 text-indigo-800 dark:bg-indigo-950/40 dark:border-indigo-500/30 dark:text-indigo-200',
    success:
      'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-500/30 dark:text-emerald-200',
    warning:
      'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-500/30 dark:text-amber-200',
    danger:
      'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-500/30 dark:text-rose-200',
  };

  return (
    <div className={`animate-fade-in p-4 border rounded-xl ${styles[type] || styles.info} ${className}`}>
      {title && <h5 className="font-semibold mb-1 text-sm">{title}</h5>}
      <p className="text-xs leading-relaxed opacity-95">{message}</p>
    </div>
  );
};

export const LoadingSpinner = ({ label = 'Loading...', size = 'md' }) => {
  const sizeClass = size === 'lg' ? 'w-10 h-10' : 'w-6 h-6';
  return (
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-600 dark:text-slate-400">
      <Loader2 className={`${sizeClass} animate-spin text-indigo-600 dark:text-indigo-500`} />
      <span className="text-sm font-medium tracking-wide">{label}</span>
    </div>
  );
};

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="animate-scale-in text-center py-12 px-4 border border-dashed border-slate-300 dark:border-slate-800 rounded-2xl bg-white/70 dark:bg-slate-900/30">
    {Icon && (
      <div className="mx-auto w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-400 mb-4">
        <Icon className="w-6 h-6" />
      </div>
    )}
    <h3 className="text-base font-semibold text-slate-900 dark:text-slate-200 mb-1">{title}</h3>
    <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto mb-6">{description}</p>
    {action}
  </div>
);

/**
 * Smoothly animates integer/decimal KPI scores from previous value to target value.
 * Automatically skips animation when `prefers-reduced-motion: reduce` is active.
 */
export const AnimatedNumber = ({ value = 0, suffix = '', prefix = '', duration = 600, className = '' }) => {
  const target = Number.isFinite(Number(value)) ? Number(value) : 0;
  const [display, setDisplay] = useState(() => target);
  const prevRef = useRef(target);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || prevRef.current === target) {
      prevRef.current = target;
      setDisplay(target);
      return undefined;
    }

    const from = prevRef.current;
    prevRef.current = target;
    const start = performance.now();
    let frameId;

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      // Cubic ease-out
      const eased = 1 - (1 - progress) ** 3;
      setDisplay(Math.round(from + (target - from) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target, duration]);

  return (
    <span className={className}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
};

export const SkeletonBlock = ({ className = 'h-4 w-full' }) => (
  <div className={`animate-pulse rounded-lg bg-slate-200/80 dark:bg-slate-800/80 ${className}`} />
);

export const DashboardSkeleton = () => (
  <div className="space-y-8 max-w-7xl mx-auto py-4">
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 md:p-8 space-y-4">
      <SkeletonBlock className="h-3 w-36" />
      <SkeletonBlock className="h-8 w-64" />
      <SkeletonBlock className="h-4 w-80 max-w-full" />
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {[1, 2, 3, 4].map((i) => (
        <div
          key={i}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <SkeletonBlock className="h-4 w-24" />
            <SkeletonBlock className="h-5 w-14 rounded-full" />
          </div>
          <SkeletonBlock className="h-7 w-20" />
          <SkeletonBlock className="h-3 w-full" />
        </div>
      ))}
    </div>
  </div>
);

export const AnalyticsSkeleton = () => (
  <div className="max-w-6xl mx-auto py-6 space-y-6">
    <div className="pb-4 border-b border-slate-200 dark:border-slate-800 space-y-2">
      <SkeletonBlock className="h-7 w-72" />
      <SkeletonBlock className="h-3.5 w-96 max-w-full" />
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4"
        >
          <SkeletonBlock className="h-4 w-32" />
          <SkeletonBlock className="h-8 w-24" />
          <SkeletonBlock className="h-2.5 w-full rounded-full" />
        </div>
      ))}
    </div>
  </div>
);
