import { useParams, Link, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen } from "lucide-react";
import { guidesData, toolsContent, editorialGuides } from "@/data/toolsData";
import NotFound from "@/pages/NotFound";

const GuideArticle = () => {
  const { slug } = useParams<{ slug: string }>();

  // Editorial long-form article branch
  const editorial = editorialGuides.find(a => a.slug === slug);
  if (editorial) {
    const relatedTool = editorial.relatedToolSlug ? toolsContent[editorial.relatedToolSlug] : undefined;
    const otherEditorials = editorialGuides.filter(a => a.slug !== slug);
    const faqSection = editorial.sections.find(section => section.heading === "Frequently asked questions");
    const faqEntries = faqSection?.paragraphs.map((paragraph) => {
      const match = paragraph.match(/^Q: (.+?) A: (.+)$/);
      return match ? { question: match[1], answer: match[2] } : null;
    }).filter((faq): faq is { question: string; answer: string } => faq !== null) ?? [];
    const howToSteps = editorial.sections
      .flatMap(section => section.paragraphs)
      .filter(paragraph => /^Step \d+: /.test(paragraph));

    return (
      <>
        <Helmet>
          <title>{editorial.title} | ToolsFlow</title>
          <meta name="description" content={editorial.metaDescription} />
          <link rel="canonical" href={`https://toolsflow.deepakmahto.me/guides/${editorial.slug}`} />
          {faqEntries.length > 0 && (
            <script type="application/ld+json">{JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: faqEntries.map(faq => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: { "@type": "Answer", text: faq.answer },
              })),
            })}</script>
          )}
          {howToSteps.length > 0 && (
            <script type="application/ld+json">{JSON.stringify({
              "@context": "https://schema.org",
              "@type": "HowTo",
              name: editorial.title,
              step: howToSteps.map((text, index) => ({
                "@type": "HowToStep",
                name: `Step ${index + 1}`,
                text,
              })),
            })}</script>
          )}
        </Helmet>
        <article className="max-w-4xl mx-auto space-y-6 animate-in">
          <div>
            <Link to="/guides" className="text-sm text-primary hover:underline mb-4 inline-block">← Back to Guides</Link>
            <h1 className="text-3xl font-bold mb-2">{editorial.title}</h1>
            <p className="text-muted-foreground">{editorial.metaDescription}</p>
            <div className="mt-3 flex items-center gap-3 rounded-lg border p-4">
  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-bold">D</div>
  <div>
    <p className="text-sm font-semibold"><Link to="/about-us" className="hover:underline">Deepak Mahto</Link></p>
    <p className="text-sm text-muted-foreground">BCA (AI) student, built ToolsFlow for college forms</p>
    <p className="text-xs text-muted-foreground">Last updated: December 2026</p>
  </div>
</div>
          </div>

          {editorial.sections.map((section, i) => (
            <Card key={i}>
              <CardHeader><CardTitle><h2>{section.heading}</h2></CardTitle></CardHeader>
              <CardContent className="space-y-4 text-muted-foreground leading-relaxed">
                {section.paragraphs.map((p, j) => <p key={j}>{p}</p>)}
              </CardContent>
            </Card>
          ))}

          {relatedTool && (
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="pt-6 text-center space-y-4">
                <h2 className="text-xl font-bold">Try {relatedTool.name} Now</h2>
                <p className="text-muted-foreground">Free, browser-based, and 100% private — no signup required.</p>
                <Link to={`/${relatedTool.slug}`}>
                  <Button size="lg">Open {relatedTool.name} <ArrowRight className="h-4 w-4 ml-2" /></Button>
                </Link>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader><CardTitle><h2>More Articles</h2></CardTitle></CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-2 gap-3">
                {otherEditorials.map((a) => (
                  <Link key={a.slug} to={`/guides/${a.slug}`} className="flex items-center gap-3 p-3 rounded-lg border border-border/50 hover:border-primary/30 hover:bg-muted/50 transition-all group">
                    <BookOpen className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                    <span className="text-sm font-medium group-hover:text-primary transition-colors">{a.title}</span>
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </article>
      </>
    );
  }

  const retiredGuide = guidesData.find((guide) => guide.slug === slug);
  if (retiredGuide) return <Navigate to={`/${retiredGuide.toolSlug}`} replace />;

  return <NotFound />;
};

export default GuideArticle;
