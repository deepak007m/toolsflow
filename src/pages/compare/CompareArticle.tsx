import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle } from "lucide-react";
import { comparisonsData, toolsContent } from "@/data/toolsData";
import { AdPlaceholder } from "@/components/AdPlaceholder";
import NotFound from "@/pages/NotFound";

const comparisonContent: Record<string, {
  intro: string;
  overviewA: string;
  overviewB: string;
  comparison: { feature: string; a: string; b: string }[];
  advantagesA: string[];
  advantagesB: string[];
  conclusion: string;
  faqs: { q: string; a: string }[];
}> = {
  "png-vs-jpg": {
    intro: "Choosing between PNG and JPG is one of the most common decisions when working with images. Both formats have their strengths and ideal use cases. This comparison helps you understand when to use each format.",
    overviewA: "PNG (Portable Network Graphics) is a lossless image format that supports transparency. It preserves every pixel of your image without any quality loss during compression. PNG is ideal for graphics, logos, screenshots, and any image that requires transparency or sharp edges.",
    overviewB: "JPG (or JPEG) is a lossy image format designed for photographs and complex images. It achieves much smaller file sizes by removing some image data that the human eye is unlikely to notice. JPG is the standard format for digital photography and web images.",
    comparison: [
      { feature: "Compression", a: "Lossless – no quality loss", b: "Lossy – some quality loss" },
      { feature: "File Size", a: "Larger files", b: "Much smaller files" },
      { feature: "Transparency", a: "Full transparency support", b: "No transparency" },
      { feature: "Best For", a: "Graphics, logos, screenshots", b: "Photos, web images" },
      { feature: "Color Depth", a: "Up to 48-bit", b: "24-bit" },
      { feature: "Web Performance", a: "Slower loading", b: "Faster loading" },
    ],
    advantagesA: ["Perfect quality preservation", "Transparency support", "Sharp edges for text and graphics", "Ideal for logos and icons", "Better for images with few colors"],
    advantagesB: ["Much smaller file sizes", "Faster page load times", "Standard for digital photography", "Adjustable quality/size balance", "Universally supported"],
    conclusion: "Use PNG for graphics, logos, and images requiring transparency. Use JPG for photographs and web images where file size matters. Our Image Compressor tool can help optimize both formats for your specific needs.",
    faqs: [
      { q: "Can I convert PNG to JPG?", a: "Yes! Use our Image Compressor or Image Resizer to save in different formats." },
      { q: "Which format is better for websites?", a: "JPG is generally better for photos (smaller files), while PNG is better for graphics and logos." },
      { q: "Does PNG always have larger file sizes?", a: "Usually yes, but for simple graphics with few colors, PNG can sometimes be smaller than JPG." },
      { q: "What about WEBP format?", a: "WEBP offers both lossy and lossless compression with smaller files, but isn't universally supported in all applications." },
    ],
  },
  "image-compressor-vs-image-resizer": {
    intro: "Image Compressor and Image Resizer are two of the most commonly confused tools. While both reduce file sizes, they work in fundamentally different ways. This guide explains the difference and helps you choose the right tool.",
    overviewA: "The Image Compressor reduces file size by optimizing the image data without changing its dimensions. It uses smart compression algorithms to remove unnecessary data while maintaining visual quality. The output image has the same width and height as the original but takes up less storage space.",
    overviewB: "The Image Resizer changes the actual pixel dimensions of your image. If you have a 4000×3000 pixel photo and resize it to 800×600, the resulting image has fewer pixels and therefore a smaller file size. The resizer is about changing dimensions, not compression quality.",
    comparison: [
      { feature: "What it changes", a: "File size only", b: "Image dimensions" },
      { feature: "Pixel count", a: "Stays the same", b: "Changes" },
      { feature: "Quality control", a: "Adjustable quality slider", b: "Based on dimensions" },
      { feature: "Use case", a: "Web optimization, email", b: "Social media, thumbnails" },
      { feature: "Speed", a: "Very fast", b: "Instant" },
      { feature: "Output format", a: "Same as input", b: "PNG" },
    ],
    advantagesA: ["Maintains original dimensions", "Fine-tuned quality control", "Better for web optimization", "Reduces bandwidth usage", "Works with multiple formats"],
    advantagesB: ["Creates specific sizes for platforms", "Generates thumbnails", "Reduces dimensions for embedding", "Maintains aspect ratio option", "Useful for batch processing"],
    conclusion: "Use Image Compressor when you want to keep the same dimensions but reduce file size. Use Image Resizer when you need specific pixel dimensions. For maximum optimization, resize first, then compress.",
    faqs: [
      { q: "Should I compress or resize first?", a: "Resize first to your target dimensions, then compress the result for optimal file size." },
      { q: "Can I use both tools together?", a: "Yes! This is the recommended approach for maximum file size reduction." },
      { q: "Which tool reduces file size more?", a: "Resizing typically has a bigger impact on file size since you're removing pixels, but both are effective." },
      { q: "Do both tools preserve image quality?", a: "Both tools allow you to balance quality and file size. The compressor gives you more control via the quality slider." },
    ],
  },
  "best-free-image-converter-tools": {
    intro: "Looking for free tools to convert, compress, and manipulate images? Our ToolsFlow platform offers a comprehensive suite of image tools that work directly in your browser. Here's a comparison of our most popular image conversion tools.",
    overviewA: "The PDF to JPG converter transforms PDF document pages into high-quality JPG images. Using PDF.js technology, it renders each page at 2x scale for crisp results. Each page becomes a separate downloadable image. Perfect for extracting content from PDFs for web use.",
    overviewB: "The JPG to PDF converter combines one or more images into a single PDF document. It supports JPG, PNG, and WEBP formats, automatically scaling and centering images on A4-sized pages. Ideal for creating document packages from photo collections.",
    comparison: [
      { feature: "Direction", a: "PDF → Images", b: "Images → PDF" },
      { feature: "Input format", a: "PDF files", b: "JPG, PNG, WEBP" },
      { feature: "Output format", a: "JPG images", b: "PDF document" },
      { feature: "Multi-file", a: "Multi-page PDFs", b: "Multiple images" },
      { feature: "Quality", a: "95% JPEG, 2x scale", b: "Original quality" },
      { feature: "Max size", a: "10MB per PDF", b: "No strict limit" },
    ],
    advantagesA: ["Extracts images from documents", "Batch download all pages", "High-quality rendering", "Preserves text clarity", "No software installation needed"],
    advantagesB: ["Combines multiple images", "Creates professional documents", "A4 page formatting", "Easy sharing as single file", "Supports multiple image formats"],
    conclusion: "Both tools serve different needs: PDF to JPG for extracting images from documents, and JPG to PDF for combining images into documents. Combined with our Image Compressor and Image Resizer, you have a complete image processing toolkit.",
    faqs: [
      { q: "Are all these tools free?", a: "Yes, every tool on our platform is 100% free with no hidden charges or limitations." },
      { q: "Do I need to create an account?", a: "No, all tools work without registration. Just open the tool and start using it." },
      { q: "Are my files secure?", a: "Absolutely. All processing happens in your browser. Files are never uploaded to our servers." },
      { q: "What browsers are supported?", a: "Our tools work on all modern browsers: Chrome, Firefox, Safari, and Edge on both desktop and mobile." },
    ],
  },
  "background-remover-vs-image-compressor": {
    intro: "Background removal and image compression solve different stages of a product-photo workflow. One changes what is visible in the image; the other reduces how much storage and bandwidth the finished image uses.",
    overviewA: "Background Remover isolates the main subject and returns a transparent PNG. It is useful when a product, portrait, or graphic must be placed on a new background. Images are securely transmitted to the processing service, and the free tool is limited to three removals per day.",
    overviewB: "Image Compressor keeps the image composition intact while reducing its file size. It runs in the browser and provides a quality control so you can compare visual detail against the resulting file size before downloading.",
    comparison: [
      { feature: "Primary job", a: "Remove the scene background", b: "Reduce image file size" },
      { feature: "Output", a: "Transparent PNG", b: "Compressed image" },
      { feature: "Processing", a: "Secure API processing", b: "In-browser processing" },
      { feature: "Best for", a: "Products, portraits, cut-outs", b: "Web pages, forms, email" },
      { feature: "Daily allowance", a: "3 removals", b: "No account required" },
      { feature: "Changes composition", a: "Yes", b: "No" },
    ],
    advantagesA: ["Creates transparent cut-outs", "Useful for product catalogues", "Avoids manual masking", "Works with portraits and objects"],
    advantagesB: ["Reduces transfer size", "Offers a quality control", "Keeps the original scene", "Runs locally in the browser"],
    conclusion: "Choose Background Remover when the background itself must disappear. Choose Image Compressor when the picture already looks right but the file is too large. For product listings, remove the background first and compress the exported PNG only if the destination accepts it.",
    faqs: [
      { q: "Does compression remove a background?", a: "No. Compression changes file encoding and quality, not the visible scene." },
      { q: "Why does background removal return PNG?", a: "PNG supports transparency, while JPG does not." },
      { q: "Which tool should I use for an upload-size limit?", a: "Use Image Compressor unless the form also requires a plain or transparent background." },
    ],
  },
  "text-to-speech-vs-word-counter": {
    intro: "Text to Speech and Word Counter support different parts of editing. Word Counter measures a draft; Text to Speech lets you hear it. Used together, they provide both objective length checks and an auditory proofreading pass.",
    overviewA: "Text to Speech reads entered text aloud using voices available through the browser. Listening can reveal missing words, repeated phrases, and sentences that feel unnatural when spoken.",
    overviewB: "Word Counter reports words, characters, sentences, paragraphs, and estimated reading time as you type or paste text. It is designed for assignments, applications, articles, and other work with length requirements.",
    comparison: [
      { feature: "Main purpose", a: "Listen and proofread", b: "Measure and analyse" },
      { feature: "Input", a: "Text to be spoken", b: "Text to be counted" },
      { feature: "Output", a: "Browser audio", b: "Live statistics" },
      { feature: "Useful for", a: "Pacing and accessibility", b: "Length requirements" },
      { feature: "Changes your text", a: "No", b: "No" },
      { feature: "Account needed", a: "No", b: "No" },
    ],
    advantagesA: ["Catches awkward phrasing", "Supports auditory review", "Offers voice and speed controls", "Useful for pronunciation checks"],
    advantagesB: ["Instant word and character totals", "Shows reading-time estimates", "Helps meet submission limits", "Updates while you edit"],
    conclusion: "Use Word Counter while drafting to stay within the required length, then use Text to Speech for a final listening pass. Neither replaces human editing, but the combination catches different classes of problems.",
    faqs: [
      { q: "Does Text to Speech create an audio file?", a: "The tool uses browser speech playback; available voices depend on your device and browser." },
      { q: "Does Word Counter store my writing?", a: "The counter analyses text in the browser and does not require an account." },
      { q: "Which should I use for proofreading?", a: "Use both: counts for structure and speech playback for flow." },
    ],
  },
  "qr-code-generator-vs-url-shortener": {
    intro: "QR codes and short links both make destinations easier to reach, but they serve different contexts. A QR code is scanned from a physical or visual surface; a short URL is tapped, typed, or shared as text.",
    overviewA: "QR Code Generator turns a URL or text value into a downloadable code image. It is suited to posters, menus, packaging, slides, and other places where users have a camera but no clickable link.",
    overviewB: "URL Shortener creates a compact link that is easier to paste into messages, documents, and social posts. The destination remains a web page, but the shared text occupies less space.",
    comparison: [
      { feature: "How users open it", a: "Scan with a camera", b: "Tap or type a link" },
      { feature: "Best channel", a: "Print and screens", b: "Messages and social posts" },
      { feature: "Output", a: "Downloadable QR image", b: "Compact URL" },
      { feature: "Best fallback", a: "Printed short URL", b: "Descriptive link text" },
      { feature: "Readable by people", a: "Not directly", b: "Yes" },
      { feature: "Can be printed", a: "Designed for print", b: "Can be printed as text" },
    ],
    advantagesA: ["Fast camera access", "Works well on printed material", "Can encode text or URLs", "Downloadable for design layouts"],
    advantagesB: ["Easy to copy and paste", "Fits character-limited spaces", "Can be opened without a camera", "Useful in email and chat"],
    conclusion: "Use a QR code when the audience will see the destination on paper, signage, packaging, or another screen. Use a short URL when the audience can click or copy text. For event posters, including both gives users a fallback if scanning is inconvenient.",
    faqs: [
      { q: "Can a QR code contain a short URL?", a: "Yes. A short destination can make the encoded pattern less dense, though the redirect service must remain available." },
      { q: "Which is better for printed posters?", a: "A QR code is usually faster, with a readable short URL printed below it as a fallback." },
      { q: "Do QR codes expire?", a: "A static QR code does not expire, but a linked web page or redirect can stop working." },
    ],
  },
};

const CompareArticle = () => {
  const { slug } = useParams<{ slug: string }>();
  const comparison = comparisonsData.find(c => c.slug === slug);

  if (!comparison) return <NotFound />;

  const articleContent = slug ? comparisonContent[slug] : undefined;

  if (!articleContent) return <NotFound />;

  return (
    <>
      <Helmet>
        <title>{comparison.title} | ToolsFlow</title>
        <meta name="description" content={comparison.metaDescription} />
        <link rel="canonical" href={`https://toolsflow.lovable.app/compare/${comparison.slug}`} />
      </Helmet>

      <div className="max-w-4xl mx-auto space-y-6 animate-in">
        <div>
          <Link to="/compare" className="text-sm text-primary hover:underline mb-4 inline-block">← Back to Comparisons</Link>
          <h1 className="text-3xl font-bold mb-2">{comparison.title}</h1>
          <p className="text-muted-foreground">{comparison.metaDescription}</p>
        </div>

        <AdPlaceholder slot="header" />

        {/* Introduction */}
        <Card>
          <CardHeader><CardTitle><h2>Introduction</h2></CardTitle></CardHeader>
          <CardContent className="text-muted-foreground"><p>{articleContent.intro}</p></CardContent>
        </Card>

        {/* Overview A */}
        <Card>
          <CardHeader><CardTitle><h2>{comparison.toolA.name}</h2></CardTitle></CardHeader>
          <CardContent className="text-muted-foreground"><p>{articleContent.overviewA}</p></CardContent>
        </Card>

        {/* Overview B */}
        <Card>
          <CardHeader><CardTitle><h2>{comparison.toolB.name}</h2></CardTitle></CardHeader>
          <CardContent className="text-muted-foreground"><p>{articleContent.overviewB}</p></CardContent>
        </Card>

        <AdPlaceholder slot="content" />

        {/* Comparison Table */}
        <Card>
          <CardHeader><CardTitle><h2>Feature Comparison</h2></CardTitle></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left p-3 font-semibold">Feature</th>
                    <th className="text-left p-3 font-semibold text-primary">{comparison.toolA.name}</th>
                    <th className="text-left p-3 font-semibold text-secondary">{comparison.toolB.name}</th>
                  </tr>
                </thead>
                <tbody>
                  {articleContent.comparison.map((row, i) => (
                    <tr key={i} className="border-b border-border/50">
                      <td className="p-3 font-medium">{row.feature}</td>
                      <td className="p-3 text-muted-foreground">{row.a}</td>
                      <td className="p-3 text-muted-foreground">{row.b}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Advantages */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader><CardTitle className="text-primary"><h2>Advantages of {comparison.toolA.name}</h2></CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {articleContent.advantagesA.map((a, i) => (
                  <li key={i} className="flex items-start gap-2"><CheckCircle className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" /><span className="text-sm text-muted-foreground">{a}</span></li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-secondary"><h2>Advantages of {comparison.toolB.name}</h2></CardTitle></CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {articleContent.advantagesB.map((a, i) => (
                  <li key={i} className="flex items-start gap-2"><CheckCircle className="h-4 w-4 text-secondary mt-0.5 flex-shrink-0" /><span className="text-sm text-muted-foreground">{a}</span></li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        <AdPlaceholder slot="content" />

        {/* Conclusion */}
        <Card>
          <CardHeader><CardTitle><h2>Which Should You Choose?</h2></CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">{articleContent.conclusion}</p>
            <div className="flex flex-wrap gap-3">
              <Link to={`/${comparison.toolA.slug}`}>
                <Button variant="outline">Try {comparison.toolA.name} <ArrowRight className="h-4 w-4 ml-2" /></Button>
              </Link>
              <Link to={`/${comparison.toolB.slug}`}>
                <Button variant="outline">Try {comparison.toolB.name} <ArrowRight className="h-4 w-4 ml-2" /></Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* FAQ */}
        <Card>
          <CardHeader><CardTitle><h2>Frequently Asked Questions</h2></CardTitle></CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {articleContent.faqs.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger>{faq.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{faq.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>

        <AdPlaceholder slot="footer" />
      </div>
    </>
  );
};

export default CompareArticle;
