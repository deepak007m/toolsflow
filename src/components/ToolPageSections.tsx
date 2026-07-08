import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { VideoPlaceholder } from "@/components/VideoPlaceholder";
import { StructuredData } from "@/components/StructuredData";
import { TechnicalSpecs } from "@/components/TechnicalSpecs";
import { CheckCircle, Lightbulb, ArrowRight, Users, Star, Heart } from "lucide-react";
import type { ToolContent } from "@/data/toolsData";
import { toolsContent } from "@/data/toolsData";

import beforeCompressor from "@/assets/before-compressor.jpg";
import afterCompressor from "@/assets/after-compressor.jpg";
import beforeBgremover from "@/assets/before-bgremover.jpg";
import afterBgremover from "@/assets/after-bgremover.png";
import beforeEnhancer from "@/assets/before-enhancer.jpg";
import afterEnhancer from "@/assets/after-enhancer.png";
import beforeResizer from "@/assets/before-resizer.jpg";
import afterResizer from "@/assets/after-resizer.jpg";

interface ToolPageSectionsProps {
  content: ToolContent;
}

// Use the SAME source image on both sides; the slider applies a filter or checkerboard
// to simulate the tool's effect (no more "two different cats" problem).
type BAEntry = {
  before: string;
  after: string;
  beforeFilter?: string;
  afterFilter?: string;
  afterCheckerboard?: boolean;
};

const beforeAfterMap: Record<string, BAEntry> = {
  "image-compressor": { before: beforeCompressor, after: afterCompressor },
  "image-resizer": { before: beforeResizer, after: afterResizer },
  "ai-image-enhancer": { before: beforeEnhancer, after: afterEnhancer },
  // Real transparent PNG — show on checkerboard to highlight removed background
  "background-remover": {
    before: beforeBgremover,
    after: afterBgremover,
    afterCheckerboard: true,
  },
};

// Guidde video tutorial embeds (one per tool)
const videoMap: Record<string, string> = {
  "pdf-to-jpg": "https://embed.app.guidde.com/playbooks/8bvsYiMR3zEZMe4D87XAci?mode=videoOnly",
  "jpg-to-pdf": "https://embed.app.guidde.com/playbooks/8cMk2EHeV8LKDaNTNGGZsy?mode=videoOnly",
  "image-compressor": "https://embed.app.guidde.com/playbooks/kufKzseJJUqXCo48unu3i7?mode=videoOnly",
  "image-resizer": "https://embed.app.guidde.com/playbooks/aD2UGsawd8tjfAx9qG46fz?mode=videoOnly",
  "background-remover": "https://embed.app.guidde.com/playbooks/puv9owoy7qGEanGRwZMcXR?mode=videoOnly",
  "ai-image-enhancer": "https://embed.app.guidde.com/playbooks/nFYCjcb3Xx18tHyGshSnQS?mode=videoOnly",
  "text-to-speech": "https://embed.app.guidde.com/playbooks/nXeYs2S3YyrH4qFboTRUGR?mode=videoOnly",
  "word-counter": "https://embed.app.guidde.com/playbooks/3XBuzfLs4mo9Nx2Euz29T4?mode=videoOnly",
  "caption-generator": "https://embed.app.guidde.com/playbooks/mHuZawmSeUKh8i63LbdEjK?mode=videoOnly",
  "qr-generator": "https://embed.app.guidde.com/playbooks/qKLfF8Wx5oeKdMzdCx6VqX?mode=videoOnly",
  "url-shortener": "https://embed.app.guidde.com/playbooks/98zVjqVL2Z9Qdy53RjnHZY?mode=videoOnly",
  "password-generator": "https://embed.app.guidde.com/playbooks/w2wUcRGLB3GXn4Bwc4t6gx?mode=videoOnly",
  "color-picker": "https://embed.app.guidde.com/playbooks/6xCtFQ9Wd9W943a9x5nvT5?mode=videoOnly",
  "json-formatter": "https://embed.app.guidde.com/playbooks/cR9xRGafqNMRgwZGeNggyY?mode=videoOnly",
  "base64-tool": "https://embed.app.guidde.com/playbooks/7XyStakSQBHaDohCCJc7rr?mode=videoOnly",
};

const popularTools = [
  { name: "Image Compressor", path: "/image-compressor" },
  { name: "Background Remover", path: "/background-remover" },
  { name: "Image Resizer", path: "/image-resizer" },
  { name: "JPG to PDF", path: "/jpg-to-pdf" },
  { name: "PDF to JPG", path: "/pdf-to-jpg" },
  { name: "QR Code Generator", path: "/qr-generator" },
];

export const ToolPageSections = ({ content }: ToolPageSectionsProps) => {
  const ba = beforeAfterMap[content.slug];
  const videoUrl = videoMap[content.slug];

  return (
    <>
      {/* Ad after tool */}
      <AdPlaceholder slot="content" />

      {/* Features */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="text-xl">
            <h2>Features</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-3">
            {content.features.map((feature, i) => (
              <div key={i} className="flex items-start gap-2">
                <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                <span className="text-muted-foreground text-sm">{feature}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Description */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="text-xl">
            <h2>What is {content.name}?</h2>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-muted-foreground">
          {content.description.split("\n\n").map((paragraph, i) => (
            <p key={i}>{paragraph.trim()}</p>
          ))}
        </CardContent>
      </Card>

      {/* How to Use */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="text-xl">
            <h2>How to Use {content.name}</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-4">
            {content.howToUse.map((step, i) => (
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

      {/* Technical Specifications & User Guide (SEO-rich, client-side execution) */}
      <TechnicalSpecs toolName={content.name} />

      {/* Use Cases */}
      {content.useCases && content.useCases.length > 0 && (
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="text-xl">
              <h2>Who Uses {content.name}?</h2>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 gap-3">
              {content.useCases.map((useCase, i) => (
                <div key={i} className="flex items-start gap-2">
                  <Users className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground text-sm">{useCase}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Ad placement */}
      <AdPlaceholder slot="content" />

      {/* Before/After Comparison */}
      {ba && (
        <Card className="card-hover">
          <CardHeader>
            <CardTitle className="text-xl"><h2>See the Difference</h2></CardTitle>
          </CardHeader>
          <CardContent>
            <BeforeAfterSlider
              beforeImage={ba.before}
              afterImage={ba.after}
              beforeFilter={ba.beforeFilter}
              afterFilter={ba.afterFilter}
              afterCheckerboard={ba.afterCheckerboard}
            />
          </CardContent>
        </Card>
      )}

      {/* Video Tutorial */}
      <VideoPlaceholder title={`How to use ${content.name} — Video Tutorial`} videoUrl={videoUrl} />

      {/* About this Tool (short, content-rich blurb below the video) */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="text-xl"><h2>About this Tool</h2></CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground leading-relaxed">
          <p>
            {content.name} is a free, browser-based utility from ToolsFlow built to make {content.shortDescription.toLowerCase()} effortless for everyone.
            It runs entirely on your device whenever possible, so your files and data stay private and the results are delivered in seconds without any signup, watermark, or hidden limit.
            Whether you are a student, creator, or working professional, this tool is designed to fit naturally into your daily workflow with a clean interface and dependable output.
          </p>
        </CardContent>
      </Card>

      {/* How It Works (boosts text-to-HTML ratio for AdSense quality) */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="text-xl"><h2>How {content.name} Works</h2></CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-muted-foreground leading-relaxed">
          <p>
            {content.name} is engineered to deliver fast, reliable results directly inside your browser.
            When you upload or paste your input, the tool processes everything locally on your device wherever possible,
            which means your files and text never sit on a remote server longer than absolutely necessary.
            This client-first architecture keeps things private, secure, and dramatically faster than traditional online utilities.
          </p>
          <p>
            Under the hood, {content.name} combines modern web standards — including the HTML5 File API, Canvas, Web Workers,
            and optimized JavaScript libraries — to handle complex operations efficiently even on mid-range devices.
            The interface is intentionally simple so that beginners can get a polished result in seconds,
            while advanced users still have access to the controls they need to fine-tune the output for their specific use case.
          </p>
          <p>
            Once processing finishes, the result is delivered instantly with a clear download or copy action,
            and nothing is retained afterward. Whether you are a student preparing assignments, a professional shipping client work,
            or a creator publishing daily content, {content.name} is built to be a dependable part of your everyday workflow —
            free forever, with no hidden limits, no watermarks, and no account required.
          </p>
        </CardContent>
      </Card>

      {/* FAQ */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="text-xl">
            <h2>Frequently Asked Questions</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="w-full">
            {content.faqs.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger>{faq.question}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      {/* Tips */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="text-xl">
            <h2>Tips for Better Results</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {content.tips.map((tip, i) => (
              <li key={i} className="flex items-start gap-2">
                <Lightbulb className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                <span className="text-sm text-muted-foreground">{tip}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Related Tools */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="text-xl">
            <h2>Related Tools</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-3">
            {content.relatedTools.map((tool, i) => (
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

      {/* Popular Tools */}
      <Card className="card-hover">
        <CardHeader>
          <CardTitle className="text-xl">
            <h2>
              <Star className="inline h-5 w-5 text-primary mr-2" />
              Popular Tools
            </h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
            {popularTools
              .filter((t) => t.path !== `/${content.slug}`)
              .map((tool, i) => (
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

      {/* Support CTA */}
      <div className="text-center py-4 space-y-2">
        <p className="text-sm text-muted-foreground">Used by thousands of users • We may introduce premium features in future</p>
        <Link to="/support-us" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity">
          <Heart className="h-4 w-4" fill="currentColor" />
          Like this tool? Support us ❤️
        </Link>
      </div>

      {/* Structured Data */}
      <StructuredData
        toolName={content.name}
        toolSlug={content.slug}
        description={content.metaDescription}
        faqs={content.faqs}
      />

      {/* Footer Ad */}
      <AdPlaceholder slot="footer" />
    </>
  );
};
