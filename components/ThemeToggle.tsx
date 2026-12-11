"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

// Runs in <head> before the page paints, so there's no flash of the wrong theme.
// Light mode is the default; dark mode is used only if the visitor chose it with the toggle.
export const themeInitScript = `(function(){try{document.documentElement.classList.toggle('dark',localStorage.getItem('theme')==='dark');}catch(e){}})();`;

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState<boolean | null>(null);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
    setDark(next);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Light mode" : "Dark mode"}
      className={`grid size-10 place-items-center rounded-full text-muted transition-colors hover:bg-brand-soft hover:text-ink ${className}`}
    >
      {/* Before hydration we don't know the theme yet; CSS picks the right icon */}
      <Sun size={19} className={dark === null ? "hidden dark:block" : dark ? "block" : "hidden"} />
      <Moon size={19} className={dark === null ? "block dark:hidden" : dark ? "hidden" : "block"} />
    </button>
  );
}
