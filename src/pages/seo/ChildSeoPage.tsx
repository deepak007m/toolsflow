import { useParams, Link, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { childSeoPages } from "@/data/childSeoPages";
import { ArrowRight, Lightbulb, CheckCircle, Play } from "lucide-react";

const ChildSeoPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const page = slug ? childSeoPages[slug] : undefined;

  if (!page) return <Navigate to="/" replace />;

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: page.faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://toolsflow.lovable.app/" },
      { "@type": "ListItem", position: 2, name: page.parentName, item: `https://toolsflow.lovable.app${page.parentPath}` },
      { "@type": "ListItem", position: 3, name: page.title, item: `https://toolsflow.lovable.app/seo/${page.slug}` },
    ],
  };

  return (
    <>
      <Helmet>
        <title>{page.metaTitle}</title>
        <meta name="description" content={page.metaDescription} />
        <link rel="canonical" href={`https://toolsflow.lovable.app/seo/${page.slug}`} />
        <meta name="robots" content="index, follow" />
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
      </Helmet>

      <div className="max-w-3xl mx-auto space-y-6 animate-in">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-primary transition-colors">Home</Link>
          <span>/</span>
          <Link to={page.parentPath} className="hover:text-primary transition-colors">{page.parentName}</Link>
          <span>/</span>
          <span className="text-foreground">{page.variant}</span>
        </nav>

        <div>
          <h1 className="text-3xl font-bold mb-2">{page.h1}</h1>
          <p className="text-muted-foreground">Free online tool — no login, no download, works instantly in your browser.</p>
        </div>

        <AdPlaceholder slot="header" />

        {/* Quick Answer */}
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
              <p className="text-sm leading-relaxed">{page.quickAnswer}</p>
            </div>
          </CardContent>
        </Card>

        {/* CTA to parent tool */}
        <div className="text-center py-4">
          <Button asChild size="lg">
            <Link to={page.parentPath}>
              Open {page.parentName} <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>

        {/* Main Content */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="text-xl">
              <h2>Complete Guide: {page.parentName} for {page.variant} Use</h2>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            {page.content.split("\n\n").map((p, i) => (
              <p key={i}>{p.trim()}</p>
            ))}
          </CardContent>
        </Card>

        <AdPlaceholder slot="content" />

        {/* Pro Tips */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="text-xl"><h2>Pro Tips for Best Results</h2></CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3">
              {page.proTips.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <Lightbulb className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-muted-foreground">{tip}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        {/* Video Placeholder */}
        <Card className="card-hover overflow-hidden">
          <div className="relative bg-gradient-to-br from-muted to-muted/50 aspect-video flex items-center justify-center group cursor-pointer">
            <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
              <Play className="h-7 w-7 text-primary-foreground ml-1" />
            </div>
            <p className="absolute bottom-4 text-sm text-muted-foreground">How to use {page.parentName} — Video Tutorial</p>
          </div>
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

        <AdPlaceholder slot="content" />

        {/* Related Child Pages */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="text-xl"><h2>Related Solutions</h2></CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-3">
              {page.relatedChildPages.map((p, i) => (
                <Link key={i} to={p.path} className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:border-primary/30 hover:bg-muted/50 transition-all group">
                  <span className="font-medium text-sm group-hover:text-primary transition-colors">{p.name}</span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Related Tools */}
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="text-xl"><h2>Related Tools</h2></CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-3">
              {page.relatedTools.map((t, i) => (
                <Link key={i} to={t.path} className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover:border-primary/30 hover:bg-muted/50 transition-all group">
                  <span className="font-medium text-sm group-hover:text-primary transition-colors">{t.name}</span>
                  <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Support CTA */}
        <div className="text-center py-6 space-y-2">
          <p className="text-sm text-muted-foreground">Used by thousands of users • We may introduce premium features in future</p>
          <Button variant="outline" asChild>
            <Link to="/support-us">Like this tool? Support us ❤️</Link>
          </Button>
        </div>

        <AdPlaceholder slot="footer" />
      </div>
    </>
  );
};

export default ChildSeoPage;
