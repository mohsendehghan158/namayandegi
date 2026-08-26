export type Theme = "light" | "dark" | "system";

const EVENT = "themechange";
const KEY = "theme";

/**
 * The theme lives on <html data-theme> — written once by the inline script in
 * the document head, then by setTheme. Components read it through
 * useSyncExternalStore rather than mirroring it into React state.
 */
export function getTheme(): Theme {
  const value = document.documentElement.dataset.theme;
  return value === "dark" || value === "light" ? value : "system";
}

export function getServerTheme(): Theme {
  return "system";
}

export function setTheme(next: Theme) {
  const root = document.documentElement;
  if (next === "system") delete root.dataset.theme;
  else root.dataset.theme = next;

  try {
    if (next === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, next);
  } catch {
    // Storage can be unavailable (private windows, blocked site data);
    // the switch still applies for this page view.
  }

  window.dispatchEvent(new Event(EVENT));
}

export function subscribeToTheme(onChange: () => void) {
  // `storage` keeps other tabs of the same app in sync.
  window.addEventListener(EVENT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("storage", onChange);
  };
}
