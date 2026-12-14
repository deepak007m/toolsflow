/**
 * Feature flags.
 *
 * PWA install promotion (install popup/banner + "Download app" buttons)
 * is PAUSED until ToolsFlow has enough users — Deepak, 15 Dec 2026.
 * The install/offline code stays in place; flip this to true to bring
 * the popup and buttons back. The service worker / offline caching is
 * untouched, so the site (and any already-installed app) keeps working.
 */
export const PWA_INSTALL_PROMOTION = false;
