interface AdPlaceholderProps {
  slot?: "header" | "sidebar" | "content" | "footer";
  className?: string;
}

// Ad placeholders intentionally render nothing so the site presents as a clean,
// finished product for AdSense review. Real ad units can be re-introduced later
// via a dedicated component without leaving empty gaps in the meantime.
export const AdPlaceholder = (_props: AdPlaceholderProps) => null;
