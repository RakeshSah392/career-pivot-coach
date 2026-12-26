import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const ThemeContext = createContext(null);
const STORAGE_KEY = 'cpc-theme'; // 'dark' | 'light' | 'system'

/**
 * Resolves the effective visual theme ('dark' | 'light') from the user preference.
 */
const resolveTheme = (preference) => {
  if (preference === 'dark' || preference === 'light') return preference;
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'dark';
};

/**
 * ThemeProvider manages Dark / Light / System appearance across the entire app.
 * Uses Tailwind v4's class-based dark variant (`.dark` on <html>) so components
 * adapt immediately with zero page reload.
 */
export const ThemeProvider = ({ children }) => {
  const [theme, setThemeState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'dark' || saved === 'light' || saved === 'system') return saved;
    } catch {
      // Ignore storage access errors (private mode, sandboxed iframes)
    }
    return 'dark';
  });

  const [resolvedTheme, setResolvedTheme] = useState(() => resolveTheme(theme));

  const applyTheme = useCallback((pref) => {
    const next = resolveTheme(pref);
    setResolvedTheme(next);

    const root = document.documentElement;
    root.classList.remove('dark', 'light');
    root.classList.add(next);
    root.dataset.theme = next;
    root.style.colorScheme = next;
  }, []);

  useEffect(() => {
    applyTheme(theme);

    // Watch OS preference changes only when user selects "system"
    if (theme !== 'system' || typeof window === 'undefined' || !window.matchMedia) {
      return undefined;
    }

    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => applyTheme('system');
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, [theme, applyTheme]);

  const setTheme = useCallback((nextTheme) => {
    if (!['dark', 'light', 'system'].includes(nextTheme)) return;
    setThemeState(nextTheme);
    try {
      localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const cycleTheme = useCallback(() => {
    setThemeState((prev) => {
      const order = ['dark', 'light', 'system'];
      const next = order[(order.indexOf(prev) + 1) % order.length];
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  }, []);

  return (
    <ThemeContext.Provider
      value={{
        theme,          // 'dark' | 'light' | 'system'
        resolvedTheme,  // 'dark' | 'light'
        isDark: resolvedTheme === 'dark',
        setTheme,
        cycleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
};
