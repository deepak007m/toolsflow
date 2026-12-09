import { Link, useLocation } from "react-router-dom";
import { ChevronRight, Home } from "lucide-react";
import { Helmet } from "react-helmet";
import { toolsContent } from "@/data/toolsData";

// Routes where breadcrumbs should NOT render (home + auth-style pages)
const HIDE_ON = new Set(["/", ""]);

// Pretty labels for known top-level non-tool routes
const STATIC_LABELS: Record<string, string> = {
  "guides": "Guides",
  "compare": "Compare Tools",
  "about-us": "About Us",
  "contact-us": "Contact Us",
  "support-us": "Support Us",
  "privacy-policy": "Privacy Policy",
  "terms-of-service": "Terms of Service",
  "disclaimer": "Disclaimer",
  "dmca": "DMCA",
};

const titleCase = (slug: string) =>
  slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");

export const Breadcrumbs = () => {
  const { pathname } = useLocation();
  if (HIDE_ON.has(pathname)) return null;

  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return null;

  const crumbs = segments.map((seg, i) => {
    const path = "/" + segments.slice(0, i + 1).join("/");
    const tool = toolsContent[seg as keyof typeof toolsContent];
    const label =
      tool?.name ?? STATIC_LABELS[seg] ?? titleCase(seg);
    return { path, label };
  });

  const itemListElement = [
    { "@type": "ListItem", position: 1, name: "Home", item: "https://toolsflow.deepakmahto.me/" },
    ...crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 2,
      name: c.label,
      item: `https://toolsflow.deepakmahto.me${c.path}`,
    })),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement,
  };

  return (
    <>
      <Helmet>
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>
      <nav aria-label="Breadcrumb" className="mb-4 text-sm">
        <ol className="flex items-center flex-wrap gap-1 text-muted-foreground">
          <li className="flex items-center">
            <Link to="/" className="hover:text-primary transition-colors flex items-center gap-1">
              <Home className="h-3.5 w-3.5" />
              <span>Home</span>
            </Link>
          </li>
          {crumbs.map((c, i) => {
            const isLast = i === crumbs.length - 1;
            return (
              <li key={c.path} className="flex items-center gap-1">
                <ChevronRight className="h-3.5 w-3.5 opacity-60" />
                {isLast ? (
                  <span className="text-foreground font-medium" aria-current="page">{c.label}</span>
                ) : (
                  <Link to={c.path} className="hover:text-primary transition-colors">{c.label}</Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
};
