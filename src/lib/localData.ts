// Local-only preferences/history. IDs and file metadata only — never contents.
export const LS = {
  theme: "theme",
  language: "toolsflow:language",
  favorites: "flowtool:favorites",
  recentTools: "toolsflow:recent-tools",
  trackRecent: "toolsflow:track-recent-tools",
  recentFiles: "toolsflow:recent-files",
  trackFiles: "toolsflow:track-recent-files",
  reducedMotion: "toolsflow:reduced-motion",
} as const;

const readJson = <T,>(key: string, fallback: T): T => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch { return fallback; }
};
const writeJson = (key: string, value: unknown) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* full/blocked */ }
  window.dispatchEvent(new Event("toolsflow:local-changed"));
};
export const readFlag = (key: string, def = true): boolean => {
  try {
    const v = localStorage.getItem(key);
    return v === null ? def : v === "1";
  } catch { return def; }
};
export const writeFlag = (key: string, on: boolean) => {
  try { localStorage.setItem(key, on ? "1" : "0"); } catch { /* ignore */ }
  window.dispatchEvent(new Event("toolsflow:local-changed"));
};

// Recently used tools (slugs only, most recent first, max 12)
export const readRecentTools = (): string[] => {
  const v = readJson<unknown>(LS.recentTools, []);
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
};
export const recordToolVisit = (slug: string) => {
  if (!readFlag(LS.trackRecent, true)) return;
  const next = [slug, ...readRecentTools().filter((s) => s !== slug)].slice(0, 12);
  writeJson(LS.recentTools, next);
};
export const clearRecentTools = () => writeJson(LS.recentTools, []);

// Recent files (name/size/type/date only, max 20)
export interface RecentFile { name: string; size: number; type: string; at: number }
export const readRecentFiles = (): RecentFile[] => {
  const v = readJson<unknown>(LS.recentFiles, []);
  return Array.isArray(v) ? (v as RecentFile[]).filter((f) => f && typeof f.name === "string") : [];
};
export const recordFile = (file: File) => {
  if (!readFlag(LS.trackFiles, true)) return;
  const entry: RecentFile = { name: file.name, size: file.size, type: file.type, at: Date.now() };
  const next = [entry, ...readRecentFiles().filter((f) => f.name !== entry.name)].slice(0, 20);
  writeJson(LS.recentFiles, next);
};
export const clearRecentFiles = () => writeJson(LS.recentFiles, []);

// Reduced motion
export const applyReducedMotion = (on: boolean) => {
  document.documentElement.classList.toggle("reduced-motion", on);
};
export const readReducedMotion = () => readFlag(LS.reducedMotion, false);

// Storage size + erase
const EXTRA_OUR_KEYS = ["shortUrls", "tf-install-snooze-v2", "tf_support_popup_last"];
const isOurs = (key: string) =>
  (Object.values(LS) as string[]).includes(key) ||
  EXTRA_OUR_KEYS.includes(key) ||
  key.startsWith("toolsflow:") || key.startsWith("flowtool:") ||
  key.startsWith("tf-") || key.startsWith("tf_");
export const storedKB = (): string => {
  let bytes = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || !isOurs(k)) continue;
      bytes += (k.length + (localStorage.getItem(k)?.length ?? 0)) * 2; // UTF-16 approx
    }
  } catch { /* ignore */ }
  return (bytes / 1024).toFixed(1);
};
export const eraseAllLocalData = () => {
  try {
    const keys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && isOurs(k)) keys.push(k);
    }
    keys.forEach((k) => localStorage.removeItem(k));
  } catch { /* ignore */ }
};
