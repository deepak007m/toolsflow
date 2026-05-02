import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { ArrowRight, BookOpen } from "lucide-react";
import { guidesData, toolsContent, editorialGuides } from "@/data/toolsData";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import NotFound from "@/pages/NotFound";

const GuideArticle = () => {
  const { slug } = useParams<{ slug: string }>();

  // Editorial long-form article branch
  const editorial = editorialGuides.find(a => a.slug === slug);
  if (editorial) {
    const relatedTool = editorial.relatedToolSlug ? toolsContent[editorial.relatedToolSlug] : undefined;
    const otherEditorials = editorialGuides.filter(a => a.slug !== slug);
    return (
      <>
        <Helmet>
          <title>{editorial.title} | ToolsFlow</title>
          <meta name="description" content={editorial.metaDescription} />
        </Helmet>
        <article className="max-w-4xl mx-auto space-y-6 animate-in">
          <div>
            <Link to="/guides" className="text-sm text-primary hover:underline mb-4 inline-block">← Back to Guides</Link>
            <h1 className="text-3xl font-bold mb-2">{editorial.title}</h1>
            <p className="text-muted-foreground">{editorial.metaDescription}</p>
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

  const guide = guidesData.find(g => g.slug === slug);

  if (!guide) return <NotFound />;

  const tool = toolsContent[guide.toolSlug];
  const relatedGuides = guidesData.filter(g => g.slug !== slug).slice(0, 4);

  return (
    <>
      <Helmet>
        <title>{guide.title} | ToolsFlow</title>
        <meta name="description" content={guide.metaDescription} />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div>
          <Link to="/guides" className="text-sm text-primary hover:underline mb-4 inline-block">← Back to Guides</Link>
          <h1 className="text-3xl font-bold mb-2">{guide.title}</h1>
          <p className="text-muted-foreground">{guide.metaDescription}</p>
        </div>

        <AdPlaceholder slot="header" />

        {/* Introduction */}
        <Card>
          <CardHeader><CardTitle><h2>Introduction</h2></CardTitle></CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              In today's digital world, having the right tools at your fingertips can save you hours of work. This comprehensive guide covers everything you need to know about using our {tool?.name || "tool"} effectively. Whether you're a beginner or an experienced user, you'll find valuable tips and techniques to improve your workflow.
            </p>
            <p>
              We'll walk you through the basics, provide step-by-step instructions, share expert tips, and answer the most common questions users have. By the end of this guide, you'll be able to use the tool with confidence and efficiency.
            </p>
          </CardContent>
        </Card>

        {/* What is the Tool */}
        {tool && (
          <Card>
            <CardHeader><CardTitle><h2>What is {tool.name}?</h2></CardTitle></CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              {tool.description.split("\n\n").map((p, i) => (
                <p key={i}>{p.trim()}</p>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Why Use This Tool */}
        <Card>
          <CardHeader><CardTitle><h2>Why Use This Tool?</h2></CardTitle></CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              There are many reasons to choose our {tool?.name || "tool"} over alternatives. Here are the key benefits that set it apart:
            </p>
            {tool && (
              <ul className="list-disc list-inside space-y-2 ml-4">
                {tool.features.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            )}
            <p>
              Unlike desktop software that requires installation and often costs money, our browser-based tool is completely free and accessible from any device. Your data stays private because everything is processed locally in your browser.
            </p>
          </CardContent>
        </Card>

        <AdPlaceholder slot="content" />

        {/* Step by Step Tutorial */}
        {tool && (
          <Card>
            <CardHeader><CardTitle><h2>Step-by-Step Tutorial</h2></CardTitle></CardHeader>
            <CardContent>
              <ol className="space-y-6">
                {tool.howToUse.map((step, i) => (
                  <li key={i} className="flex gap-4">
                    <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {i + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-lg">{step.step}</p>
                      <p className="text-muted-foreground mt-1">{step.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        )}

        {/* Tips for Best Results */}
        {tool && (
          <Card>
            <CardHeader><CardTitle><h2>Tips for Best Results</h2></CardTitle></CardHeader>
            <CardContent className="space-y-4 text-muted-foreground">
              <p>Follow these expert tips to get the most out of the {tool.name}:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                {tool.tips.map((tip, i) => <li key={i}>{tip}</li>)}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Common Problems */}
        <Card>
          <CardHeader><CardTitle><h2>Common Problems and Solutions</h2></CardTitle></CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <div>
              <p className="font-semibold text-foreground">The tool isn't loading</p>
              <p>Try refreshing the page or using a different browser. Our tools work best on Chrome, Firefox, Safari, and Edge.</p>
            </div>
            <div>
              <p className="font-semibold text-foreground">File is too large</p>
              <p>Most tools have file size limits for optimal browser performance. Try reducing your file size first or splitting it into smaller parts.</p>
            </div>
            <div>
              <p className="font-semibold text-foreground">Results aren't as expected</p>
              <p>Double-check your settings and try different options. Each tool provides customization to help you achieve the desired result.</p>
            </div>
            <div>
              <p className="font-semibold text-foreground">Tool doesn't work on mobile</p>
              <p>All our tools are mobile-responsive, but some features may work better on larger screens. Try switching to landscape mode for a better experience.</p>
            </div>
          </CardContent>
        </Card>

        {/* FAQ */}
        {tool && (
          <Card>
            <CardHeader><CardTitle><h2>Frequently Asked Questions</h2></CardTitle></CardHeader>
            <CardContent>
              <Accordion type="single" collapsible className="w-full">
                {tool.faqs.map((faq, i) => (
                  <AccordionItem key={i} value={`faq-${i}`}>
                    <AccordionTrigger>{faq.question}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        )}

        {/* CTA */}
        {tool && (
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="pt-6 text-center space-y-4">
              <h2 className="text-xl font-bold">Ready to Try {tool.name}?</h2>
              <p className="text-muted-foreground">Use our free {tool.name.toLowerCase()} tool right now – no signup required.</p>
              <Link to={`/${tool.slug}`}>
                <Button size="lg">
                  Try {tool.name} Now <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}

        <AdPlaceholder slot="content" />

        {/* Related Guides */}
        <Card>
          <CardHeader><CardTitle><h2>Related Guides</h2></CardTitle></CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-3">
              {relatedGuides.map((g) => (
                <Link key={g.slug} to={`/guides/${g.slug}`} className="flex items-center gap-3 p-3 rounded-lg border border-border/50 hover:border-primary/30 hover:bg-muted/50 transition-all group">
                  <BookOpen className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
                  <span className="text-sm font-medium group-hover:text-primary transition-colors">{g.title}</span>
                </Link>
              ))}
            </div>
          </CardContent>
        </Card>

        <AdPlaceholder slot="footer" />
      </div>
    </>
  );
};

export default GuideArticle;
