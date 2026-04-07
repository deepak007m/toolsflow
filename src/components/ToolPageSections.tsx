import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import { BeforeAfterSlider } from "@/components/BeforeAfterSlider";
import { VideoPlaceholder } from "@/components/VideoPlaceholder";
import { StructuredData } from "@/components/StructuredData";
import { CheckCircle, Lightbulb, ArrowRight, Users, Star, Heart } from "lucide-react";
import type { ToolContent } from "@/data/toolsData";
import { toolsContent } from "@/data/toolsData";

import beforeCompressor from "@/assets/before-compressor.jpg";
import afterCompressor from "@/assets/after-compressor.jpg";
import beforeBgremover from "@/assets/before-bgremover.jpg";
import afterBgremover from "@/assets/after-bgremover.jpg";
import beforeEnhancer from "@/assets/before-enhancer.jpg";
import afterEnhancer from "@/assets/after-enhancer.jpg";
import beforeResizer from "@/assets/before-resizer.jpg";
import afterResizer from "@/assets/after-resizer.jpg";

import videoCompressor from "@/assets/video-compressor.mp4.asset.json";
import videoBgremover from "@/assets/video-bgremover.mp4.asset.json";
import videoEnhancer from "@/assets/video-enhancer.mp4.asset.json";
import videoResizer from "@/assets/video-resizer.mp4.asset.json";
import videoQr from "@/assets/video-qr.mp4.asset.json";
import videoJpgtopdf from "@/assets/video-jpgtopdf.mp4.asset.json";
import videoPdftojpg from "@/assets/video-pdftojpg.mp4.asset.json";
import videoTts from "@/assets/video-tts.mp4.asset.json";
import videoPassword from "@/assets/video-password.mp4.asset.json";
import videoUrlshortener from "@/assets/video-urlshortener.mp4.asset.json";
import videoCaption from "@/assets/video-caption.mp4.asset.json";
import videoColorpicker from "@/assets/video-colorpicker.mp4.asset.json";
import videoWordcounter from "@/assets/video-wordcounter.mp4.asset.json";
import videoJson from "@/assets/video-json.mp4.asset.json";
import videoBase64 from "@/assets/video-base64.mp4.asset.json";

interface ToolPageSectionsProps {
  content: ToolContent;
}

const beforeAfterMap: Record<string, { before: string; after: string }> = {
  "image-compressor": { before: beforeCompressor, after: afterCompressor },
  "background-remover": { before: beforeBgremover, after: afterBgremover },
  "ai-image-enhancer": { before: beforeEnhancer, after: afterEnhancer },
  "image-resizer": { before: beforeResizer, after: afterResizer },
};

const videoMap: Record<string, string> = {
  "image-compressor": videoCompressor.url,
  "background-remover": videoBgremover.url,
  "ai-image-enhancer": videoEnhancer.url,
  "image-resizer": videoResizer.url,
  "qr-generator": videoQr.url,
  "jpg-to-pdf": videoJpgtopdf.url,
  "pdf-to-jpg": videoPdftojpg.url,
  "text-to-speech": videoTts.url,
  "password-generator": videoPassword.url,
  "url-shortener": videoUrlshortener.url,
  "caption-generator": videoCaption.url,
  "color-picker": videoColorpicker.url,
  "word-counter": videoWordcounter.url,
  "json-formatter": videoJson.url,
  "base64-tool": videoBase64.url,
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
            <BeforeAfterSlider beforeImage={ba.before} afterImage={ba.after} />
          </CardContent>
        </Card>
      )}

      {/* Video Tutorial */}
      <VideoPlaceholder title={`How to use ${content.name} — Video Tutorial`} videoUrl={videoUrl} />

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
