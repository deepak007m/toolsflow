/** Inline ToolsFlow mark: bulb + wrench + flow wave. Zero network requests,
 *  renders instantly in the header (the old mark was a 956KB PNG). */
export const LogoMark = ({ className = "h-9 w-9" }: { className?: string }) => (
  <svg viewBox="0 0 48 48" className={`${className} shrink-0`} role="img" aria-label="ToolsFlow logo">
    {/* rays */}
    <g stroke="#F5C518" strokeWidth="2.6" strokeLinecap="round">
      <path d="M24 1.5v4" />
      <path d="M10.5 5l2.4 3.2" />
      <path d="M37.5 5l-2.4 3.2" />
      <path d="M4 15.5l3.8 1.4" />
      <path d="M44 15.5l-3.8 1.4" />
    </g>
    {/* bulb */}
    <path
      d="M24 7a13.5 13.5 0 0 1 7.9 24.4c-1.3 1-2 2.1-2.4 3.6h-11c-.4-1.5-1.1-2.6-2.4-3.6A13.5 13.5 0 0 1 24 7Z"
      fill="#FFD93B"
      stroke="#22304A"
      strokeWidth="2.2"
      strokeLinejoin="round"
    />
    <ellipse cx="17.5" cy="15" rx="3.4" ry="2.2" fill="#FFF7CC" transform="rotate(-32 17.5 15)" />
    {/* gear hint */}
    <circle cx="24" cy="21" r="7.4" fill="none" stroke="#B9C2D4" strokeWidth="2.6" strokeDasharray="2.6 2.4" opacity="0.85" />
    {/* wrench (open-end, diagonal) */}
    <g transform="translate(11.5 8.5) scale(1.08)">
      <path
        d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"
        fill="#F4F6FA"
        stroke="#22304A"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </g>
    {/* base */}
    <path d="M19.2 36.6h9.6l-.9 3.2h-7.8Z" fill="#C7CEDA" stroke="#22304A" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M20.4 41.6h7.2l-1.2 2.6a3.4 3.4 0 0 1-4.8 0Z" fill="#9AA5B8" stroke="#22304A" strokeWidth="1.6" strokeLinejoin="round" />
    {/* flow wave */}
    <path
      d="M2.5 34.5C10 29.5 15 38 23 35.5c7-2.2 12.5-7.5 22.5-9.5-1.2 5.5-6 10-13 11.8C23 40.2 15 34 8 38.6c-2.4 1.6-4.4.6-5.5-4.1Z"
      fill="#22B8E6"
      stroke="#0E7FB8"
      strokeWidth="1.4"
      strokeLinejoin="round"
      opacity="0.95"
    />
    <circle cx="38" cy="31.5" r="1.3" fill="#BDEFFF" />
    <circle cx="11" cy="34.8" r="1.1" fill="#BDEFFF" />
  </svg>
);
