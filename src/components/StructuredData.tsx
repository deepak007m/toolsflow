import { Helmet } from "react-helmet";

interface StructuredDataProps {
  toolName: string;
  toolSlug: string;
  description: string;
  faqs?: { question: string; answer: string }[];
  howToSteps?: { step: string; detail: string }[];
}

export const StructuredData = ({ toolName, toolSlug, description, faqs, howToSteps }: StructuredDataProps) => {
  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: `${toolName} - ToolsFlow`,
    url: `https://toolsflow.deepakmahto.me/${toolSlug}`,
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
      { "@type": "ListItem", position: 1, name: "Home", item: "https://toolsflow.deepakmahto.me/" },
      { "@type": "ListItem", position: 2, name: toolName, item: `https://toolsflow.deepakmahto.me/${toolSlug}` },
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

  const howToSchema = howToSteps?.length ? {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `How to Use ${toolName}`,
    step: howToSteps.map((step, index) => ({
      "@type": "HowToStep",
      name: step.step,
      text: step.detail,
      position: index + 1,
    })),
  } : null;

  const videoSchema = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: `How to Use ${toolName} - Tutorial`,
    description: `Learn how to use ${toolName} online for free. Step-by-step video guide.`,
    thumbnailUrl: "https://toolsflow.deepakmahto.me/placeholder.svg",
    uploadDate: new Date().toISOString(),
    contentUrl: `https://toolsflow.deepakmahto.me/${toolSlug}`,
    embedUrl: `https://toolsflow.deepakmahto.me/${toolSlug}`,
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(webAppSchema)}</script>
      <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      {faqSchema && <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>}
      {howToSchema && <script type="application/ld+json">{JSON.stringify(howToSchema)}</script>}
      <script type="application/ld+json">{JSON.stringify(videoSchema)}</script>
    </Helmet>
  );
};
