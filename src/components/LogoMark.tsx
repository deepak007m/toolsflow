/** Exact ToolsFlow logo (lightbulb + gear/wrench + blue flow), optimized
 *  small sizes in /public: header uses the 3.6KB 72px PNG, preloaded in
 *  index.html. The original 369KB/956KB PNGs are no longer shipped. */
export const LogoMark = ({ className = "h-9 w-9" }: { className?: string }) => (
  <img
    src="/logo-72.png"
    srcSet="/logo-72.png 63w, /logo-144.png 125w, /logo-224.png 195w"
    sizes="112px"
    alt="ToolsFlow logo"
    width={36}
    height={36}
    fetchPriority="high"
    decoding="async"
    className={`${className} shrink-0 object-contain`}
  />
);
