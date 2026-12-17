import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const storageKey = "dekom-ch5-theme";
const listeners = new Set<() => void>();
let currentTheme: Theme = "light";

const readStoredTheme = (): Theme | undefined => {
  try {
    const stored = window.localStorage.getItem(storageKey);
    return stored === "light" || stored === "dark" ? stored : undefined;
  } catch {
    return undefined;
  }
};

const applyTheme = (theme: Theme) => {
  currentTheme = theme;
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.classList.toggle("light", theme === "light");
  root.style.colorScheme = theme;
  listeners.forEach((notify) => notify());
};

/**
 * Runs one time, before React renders. Gets the last theme of this panel,
 * or the default from config.ts if the panel did not switch the theme yet.
 */
export function startTheme(defaultTheme: Theme) {
  applyTheme(readStoredTheme() ?? defaultTheme);
}

/** Switches the theme and keeps it on this panel (localStorage stays after a reload) */
export function setTheme(theme: Theme) {
  try {
    window.localStorage.setItem(storageKey, theme);
  } catch {
    // Private mode or a locked browser: the switch operates until the next reload
  }
  applyTheme(theme);
}

const listen = (notify: () => void) => {
  listeners.add(notify);
  return () => listeners.delete(notify);
};
const read = () => currentTheme;

/** The current theme. Renders again when the theme changes. */
export function useTheme() {
  const theme = useSyncExternalStore(listen, read, read);
  return {
    theme,
    isDark: theme === "dark",
    setTheme,
    toggleTheme: () => setTheme(theme === "dark" ? "light" : "dark"),
  };
}
