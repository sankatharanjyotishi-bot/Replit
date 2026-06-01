import { useCallback, useEffect, useState } from "react";

const KEY = "sk_theme";

export function useDarkMode() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) return saved === "dark";
    } catch { /* SSR / storage blocked */ }
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  // Apply class to <html> whenever isDark changes
  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  // Stay in sync with OS preference when user has no explicit saved choice
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem(KEY)) setIsDark(e.matches);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const toggle = useCallback(() => {
    setIsDark(prev => {
      const next = !prev;
      try { localStorage.setItem(KEY, next ? "dark" : "light"); } catch { /* ignore */ }
      return next;
    });
  }, []);

  return { isDark, toggle };
}
