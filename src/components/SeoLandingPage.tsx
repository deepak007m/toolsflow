import { Helmet } from "react-helmet";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

import { CheckCircle, ArrowRight, Lightbulb } from "lucide-react";
import type { SeoPage } from "@/data/seoPages";

interface SeoLandingPageProps {
  page: SeoPage;
  children: React.ReactNode; // The embedded tool component
}

export const SeoLandingPage = ({ page, children }: SeoLandingPageProps) => {
  const faqSchema = page.whenToUse ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  } : null;

  const howToSchema = page.whenToUse ? {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `How to Use ${page.title}`,
    step: page.howToUse.map((step, index) => ({
      "@type": "HowToStep",
      name: step.step,
      text: step.detail,
      position: index + 1,
    })),
  } : null;

  const pageUrl = `https://toolsflow.deepakmahto.me/${page.slug}`;
  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: page.title,
    url: pageUrl,
    description: page.metaDescription,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any (web browser)",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };

  return (
    <>
      <Helmet>
        <title>{page.metaTitle}</title>
        <meta name="description" content={page.metaDescription} />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:title" content={page.metaTitle} />
        <meta property="og:description" content={page.metaDescription} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={page.metaTitle} />
        <meta name="twitter:description" content={page.metaDescription} />
        <script type="application/ld+json">{JSON.stringify(webAppSchema)}</script>
        {faqSchema && <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>}
        {howToSchema && <script type="application/ld+json">{JSON.stringify(howToSchema)}</script>}
      </Helmet>

      <div className="max-w-3xl mx-auto space-y-6 animate-in">
        {/* H1 Title */}
        <div>
          <h1 className="text-3xl font-bold mb-2">{page.title}</h1>
        </div>

        {/* Top Ad */}
        

        {/* Introduction */}
        <Card className="card-hover">
          <CardContent className="pt-6">
            <p className="text-muted-foreground leading-relaxed">{page.introduction}</p>
          </CardContent>
        </Card>

        {page.whenToUse && (
          <Card className="card-hover">
            <CardHeader>
              <CardTitle className="text-xl"><h2>When to Use This Tool</h2></CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">{page.whenToUse}</p>
            </CardContent>
          </Card>
        )}

        {/* Embedded Tool */}
        <Card>
          <CardHeader>
            <CardTitle>Use the Tool</CardTitle>
          </CardHeader>
          <CardContent>
            {children}
          </CardContent>
        </Card>

        {/* Mid-content Ad */}
        

        {/* How to Use */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="text-xl"><h2>How to Use This Tool</h2></CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="space-y-4">
              {page.howToUse.map((step, i) => (
                <li key={i} className="flex gap-4">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                    {i + 1}
                  </div>
                  <div>
                    <p className="font-medium">{step.step}</p>
                    <p className="text-sm text-muted-foreground mt-1">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        {/* Features */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="text-xl"><h2>Features</h2></CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-3">
              {page.features.map((feature, i) => (
                <div key={i} className="flex items-start gap-2">
                  <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* FAQ */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="text-xl"><h2>Frequently Asked Questions</h2></CardTitle>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {page.faqs.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger>{faq.question}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        {/* Ad */}
        

        {/* Related Tools */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="text-xl"><h2>Related Tools</h2></CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-3">
              {page.relatedTools.map((tool, i) => (
                <Link
                  key={i}
                  to={tool.path}
                  className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:border-primary/30 hover:bg-muted/50 transition-all group"
                >
                  <span className="font-medium text-sm group-hover:text-primary transition-colors">{tool.name}</span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Related SEO Pages */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="text-xl"><h2>You May Also Like</h2></CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-3">
              {page.relatedSeoPages.map((sp, i) => (
                <Link
                  key={i}
                  to={sp.path}
                  className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:border-primary/30 hover:bg-muted/50 transition-all group"
                >
                  <span className="font-medium text-sm group-hover:text-primary transition-colors">{sp.name}</span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Footer Ad */}
        
      </div>
    </>
  );
};
