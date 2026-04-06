import { Helmet } from "react-helmet";

interface StructuredDataProps {
  toolName: string;
  toolSlug: string;
  description: string;
  faqs?: { question: string; answer: string }[];
}

export const StructuredData = ({ toolName, toolSlug, description, faqs }: StructuredDataProps) => {
  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${toolName} - ToolsFlow`,
    url: `https://toolsflow.lovable.app/${toolSlug}`,
    description,
    applicationCategory: "UtilityApplication",
    operatingSystem: "All",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    browserRequirements: "Requires JavaScript. Requires HTML5.",
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://toolsflow.lovable.app/" },
      { "@type": "ListItem", position: 2, name: toolName, item: `https://toolsflow.lovable.app/${toolSlug}` },
    ],
  };

  const faqSchema = faqs?.length ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  } : null;

  const videoSchema = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: `How to Use ${toolName} - Tutorial`,
    description: `Learn how to use ${toolName} online for free. Step-by-step video guide.`,
    thumbnailUrl: "https://toolsflow.lovable.app/placeholder.svg",
    uploadDate: new Date().toISOString().split("T")[0],
    contentUrl: `https://toolsflow.lovable.app/${toolSlug}`,
    embedUrl: `https://toolsflow.lovable.app/${toolSlug}`,
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(webAppSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      {faqSchema && <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>}
      <script type="application/ld+json">{JSON.stringify(videoSchema)}</script>
    </Helmet>
  );
};
