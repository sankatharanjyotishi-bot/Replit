import { useEffect } from "react";

const KEY = "sk_theme";

// Dark mode is disabled — app always renders in light mode
// to guarantee a consistent white background regardless of OS setting.
export function useDarkMode() {
  useEffect(() => {
    // Remove any saved dark preference and strip the .dark class
    try { localStorage.removeItem(KEY); } catch { /* storage blocked */ }
    document.documentElement.classList.remove("dark");
    document.documentElement.style.colorScheme = "light";
  }, []);

  return { isDark: false, toggle: () => {} };
}
