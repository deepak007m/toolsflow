import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "flowtool:favorites";

const read = (): string[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
};

export const useFavorites = () => {
  const [favorites, setFavorites] = useState<string[]>(() =>
    typeof window === "undefined" ? [] : read(),
  );

  useEffect(() => {
    const sync = () => setFavorites(read());
    window.addEventListener("storage", sync);
    window.addEventListener("flowtool:favorites-changed", sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("flowtool:favorites-changed", sync);
    };
  }, []);

  const persist = useCallback((next: string[]) => {
    setFavorites(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
    window.dispatchEvent(new Event("flowtool:favorites-changed"));
  }, []);

  const toggleFavorite = useCallback(
    (slug: string) => {
      const current = read();
      persist(current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug]);
    },
    [persist],
  );

  const isFavorite = useCallback((slug: string) => favorites.includes(slug), [favorites]);

  return { favorites, toggleFavorite, isFavorite };
};
