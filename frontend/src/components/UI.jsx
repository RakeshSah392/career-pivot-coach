import React, { useState, useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';

export const Card = ({ children, className = '', hover = false }) => (
  <div
    className={`liquid-surface rounded-2xl p-4 sm:p-6 min-w-0 transition-all duration-200 ${
      hover
        ? 'card-lift liquid-border hover:border-[#269BFF]/45 dark:hover:border-[#00E5E5]/45'
        : ''
    } ${className}`}
  >
    {children}
  </div>
);

export const Badge = ({ children, variant = 'primary', className = '' }) => {
  const variants = {
    primary:
      'bg-[#269BFF]/12 text-[#1d5bd6] border-[#477CFF]/30 dark:bg-[#00E5E5]/10 dark:text-[#00E5E5] dark:border-[#00E5E5]/30',
    success:
      'bg-[#00D9D5]/12 text-[#007a78] border-[#00D9D5]/35 dark:bg-[#00D9D5]/12 dark:text-[#00E5E5] dark:border-[#00D9D5]/35',
    warning:
      'bg-amber-500/12 text-amber-800 border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/30',
    danger:
      'bg-[#F000C8]/10 text-[#b00093] border-[#F000C8]/30 dark:bg-[#F000C8]/14 dark:text-[#ff6be4] dark:border-[#F000C8]/35',
    neutral:
      'bg-slate-900/[0.05] text-slate-700 border-slate-900/10 dark:bg-white/[0.06] dark:text-[#F3F4F8] dark:border-white/[0.12]',
    purple:
      'bg-[#A33CF2]/12 text-[#7722c4] border-[#A33CF2]/30 dark:bg-[#A33CF2]/16 dark:text-[#d59bff] dark:border-[#A33CF2]/35',
  };

  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border tracking-wide transition-colors ${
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
    'btn-tactile inline-flex items-center justify-center font-semibold rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-[#080808] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary:
      'liquid-gradient-btn text-white shadow-md shadow-[#7958F5]/25 focus:ring-[#269BFF]',
    secondary:
      'bg-white/85 hover:bg-white text-[#080808] border border-slate-900/12 dark:bg-white/[0.06] dark:hover:bg-white/[0.12] dark:text-white dark:border-white/[0.14] backdrop-blur-md focus:ring-[#00E5E5]',
    outline:
      'bg-transparent hover:bg-[#7958F5]/10 text-[#080808] border border-slate-900/14 dark:hover:bg-[#00E5E5]/10 dark:text-[#F3F4F8] dark:border-white/[0.16] focus:ring-[#7958F5]',
    success:
      'bg-gradient-to-r from-[#00D9D5] to-[#269BFF] hover:from-[#00E5E5] hover:to-[#477CFF] text-[#080808] shadow-sm focus:ring-[#00E5E5]',
    danger:
      'bg-gradient-to-r from-[#A33CF2] to-[#F000C8] hover:from-[#E000E8] hover:to-[#F000C8] text-white shadow-sm focus:ring-[#F000C8]',
    ghost:
      'bg-transparent hover:bg-slate-900/[0.06] text-slate-600 hover:text-[#080808] dark:hover:bg-white/[0.08] dark:text-[#b4b7c7] dark:hover:text-white focus:ring-[#269BFF]',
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
    indigo: 'liquid-gradient-fill',
    emerald: 'bg-gradient-to-r from-[#00E5E5] via-[#00D9D5] to-[#269BFF]',
    amber: 'bg-gradient-to-r from-[#477CFF] via-[#7958F5] to-[#A33CF2]',
    rose: 'bg-gradient-to-r from-[#A33CF2] via-[#E000E8] to-[#F000C8]',
    purple: 'bg-gradient-to-r from-[#7958F5] via-[#A33CF2] to-[#E000E8]',
  };

  return (
    <div className={`w-full bg-slate-200/75 dark:bg-white/[0.08] rounded-full h-2.5 overflow-hidden ${className}`}>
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
    <div className="flex flex-col items-center justify-center py-12 gap-3 text-slate-600 dark:text-[#b4b7c7]">
      <Loader2 className={`${sizeClass} animate-spin text-[#477CFF] dark:text-[#00E5E5]`} />
      <span className="text-sm font-medium tracking-wide">{label}</span>
    </div>
  );
};

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="animate-scale-in text-center py-12 px-4 border border-dashed border-[#7958F5]/35 dark:border-[#00E5E5]/30 rounded-2xl liquid-surface">
    {Icon && (
      <div className="mx-auto w-12 h-12 rounded-2xl bg-gradient-to-br from-[#00E5E5]/18 via-[#269BFF]/18 to-[#E000E8]/18 border border-white/25 dark:border-white/15 flex items-center justify-center text-[#477CFF] dark:text-[#00E5E5] mb-4">
        <Icon className="w-6 h-6" />
      </div>
    )}
    <h3 className="text-base font-semibold text-[#080808] dark:text-white mb-1">{title}</h3>
    <p className="text-sm text-slate-600 dark:text-[#b4b7c7] max-w-md mx-auto mb-6">{description}</p>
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
