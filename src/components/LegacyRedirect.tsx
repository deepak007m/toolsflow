import { Navigate, useParams } from "react-router-dom";
import { childSeoPages } from "@/data/childSeoPages";
import { guidesData } from "@/data/toolsData";

interface LegacyRedirectProps {
  to?: string;
  type?: "child-seo" | "guide";
}

export const LegacyRedirect = ({ to, type }: LegacyRedirectProps) => {
  const { slug } = useParams<{ slug: string }>();

  if (to) return <Navigate to={to} replace />;

  if (type === "child-seo" && slug) {
    return <Navigate to={childSeoPages[slug]?.parentPath ?? "/"} replace />;
  }

  if (type === "guide" && slug) {
    const guide = guidesData.find((item) => item.slug === slug);
    return <Navigate to={guide ? `/${guide.toolSlug}` : "/guides"} replace />;
  }

  return <Navigate to="/" replace />;
};