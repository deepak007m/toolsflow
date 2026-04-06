// Programmatic SEO: 5 child pages per tool
export interface ChildSeoPage {
  slug: string;
  parentSlug: string;
  parentName: string;
  parentPath: string;
  variant: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  quickAnswer: string;
  content: string;
  proTips: string[];
  faqs: { question: string; answer: string }[];
  relatedChildPages: { name: string; path: string }[];
  relatedTools: { name: string; path: string }[];
}

const tools = [
  { slug: "image-compressor", name: "Image Compressor", path: "/image-compressor" },
  { slug: "image-resizer", name: "Image Resizer", path: "/image-resizer" },
  { slug: "background-remover", name: "Background Remover", path: "/background-remover" },
  { slug: "jpg-to-pdf", name: "JPG to PDF Converter", path: "/jpg-to-pdf" },
  { slug: "pdf-to-jpg", name: "PDF to JPG Converter", path: "/pdf-to-jpg" },
  { slug: "qr-generator", name: "QR Code Generator", path: "/qr-generator" },
  { slug: "password-generator", name: "Password Generator", path: "/password-generator" },
  { slug: "text-to-speech", name: "Text to Speech", path: "/text-to-speech" },
  { slug: "word-counter", name: "Word Counter", path: "/word-counter" },
  { slug: "url-shortener", name: "URL Shortener", path: "/url-shortener" },
  { slug: "color-picker", name: "Color Picker", path: "/color-picker" },
  { slug: "ai-image-enhancer", name: "AI Image Enhancer", path: "/ai-image-enhancer" },
  { slug: "caption-generator", name: "Caption Generator", path: "/caption-generator" },
  { slug: "json-formatter", name: "JSON Formatter", path: "/json-formatter" },
  { slug: "base64-tool", name: "Base64 Encoder/Decoder", path: "/base64-tool" },
];

interface VariantTemplate {
  suffix: string;
  variant: string;
  titleTemplate: (name: string) => string;
  metaTitleTemplate: (name: string) => string;
  metaDescTemplate: (name: string) => string;
  h1Template: (name: string) => string;
  quickAnswerTemplate: (name: string) => string;
  contentTemplate: (name: string) => string;
  proTipsTemplate: (name: string) => string[];
  faqsTemplate: (name: string) => { question: string; answer: string }[];
}

const variants: VariantTemplate[] = [
  {
    suffix: "for-mobile",
    variant: "Mobile",
    titleTemplate: (n) => `${n} for Mobile – Free Online`,
    metaTitleTemplate: (n) => `${n} for Mobile – Free, Fast, No App | ToolsFlow`,
    metaDescTemplate: (n) => `Use ${n} on your mobile phone for free. No app download needed — works directly in your mobile browser. Fast, secure, and optimized for touch.`,
    h1Template: (n) => `${n} for Mobile – Works on Any Phone`,
    quickAnswerTemplate: (n) => `Yes, our ${n} works perfectly on all mobile devices including Android and iPhone. No app installation required — just open it in your mobile browser and start using it instantly.`,
    contentTemplate: (n) => `Mobile users make up over 60% of internet traffic, and our ${n} is built mobile-first. The interface adapts to any screen size, buttons are touch-friendly, and processing happens locally on your device for maximum speed.\n\nUnlike native apps that consume storage and require updates, our browser-based ${n} is always up-to-date and ready to use. Simply open the tool in Chrome, Safari, Firefox, or any modern mobile browser. The responsive design ensures every feature is accessible on screens as small as 4 inches.\n\nFile handling is seamless on mobile — tap the upload button to access your camera roll or file manager. Results are saved directly to your downloads folder. Whether you're on a bus, in a meeting, or away from your computer, you have full access to professional-grade tools right in your pocket.\n\nOur mobile optimization includes reduced data usage, faster load times through lazy loading, and touch-optimized controls. The tool loads in under 2 seconds on 4G connections and works offline for previously loaded pages.\n\nSecurity is paramount on mobile. All processing happens in your browser — no files are uploaded to servers. This means your data stays on your device, even on public Wi-Fi networks. You get desktop-quality results with mobile convenience.`,
    proTipsTemplate: (n) => [
      `Use Chrome or Safari for the best ${n} experience on mobile`,
      "Enable 'Desktop mode' in your browser if any feature seems truncated",
      "Save the page to your home screen for app-like quick access",
      "Use landscape mode for better preview of results on small screens",
      "Close background apps to free up memory for faster processing",
      "Connect to Wi-Fi for larger files to avoid data charges",
    ],
    faqsTemplate: (n) => [
      { question: `Does ${n} work on iPhone?`, answer: `Yes! Our ${n} works on all iPhones with Safari, Chrome, or any modern browser. No app needed.` },
      { question: `Do I need to download an app?`, answer: `No. The tool runs entirely in your mobile browser. No installation, no storage usage, no updates to manage.` },
      { question: `Is it as fast as desktop?`, answer: `Modern smartphones are powerful enough to handle all processing. You may notice slightly longer times for very large files, but most operations complete in seconds.` },
      { question: `Can I use it on tablet?`, answer: `Absolutely. The tool is optimized for all screen sizes including iPads and Android tablets.` },
    ],
  },
  {
    suffix: "high-quality",
    variant: "High Quality",
    titleTemplate: (n) => `${n} – High Quality Output Free`,
    metaTitleTemplate: (n) => `${n} High Quality – Free Online Tool | ToolsFlow`,
    metaDescTemplate: (n) => `Get high-quality results with our free ${n}. Professional-grade output with no quality loss. No login required, works in browser.`,
    h1Template: (n) => `${n} – Professional High Quality Results`,
    quickAnswerTemplate: (n) => `Our ${n} delivers professional-grade, high-quality output that rivals paid software. Using advanced algorithms and optimized processing, you get the best possible results — completely free.`,
    contentTemplate: (n) => `Quality matters, and our ${n} is engineered to deliver the highest possible output quality. We use state-of-the-art algorithms that prioritize preserving detail, color accuracy, and sharpness in every operation.\n\nFor image tools, this means using advanced interpolation methods like Lanczos resampling, perceptual quality optimization, and intelligent color space handling. For text and utility tools, it means precise parsing, accurate encoding, and standards-compliant output.\n\nProfessional photographers, designers, and content creators rely on output quality for their work. Our tool bridges the gap between expensive desktop software and free online alternatives. You get professional results without the professional price tag.\n\nEvery output is optimized for its intended use case. Images maintain their metadata, color profiles, and resolution. Documents preserve formatting and structure. The tool intelligently balances file size and quality to give you the best of both worlds.\n\nWe continuously benchmark our output against industry standards and competing tools. Our users consistently report that our quality matches or exceeds paid alternatives. This commitment to quality is why thousands of professionals trust ToolsFlow for their daily workflow.`,
    proTipsTemplate: (n) => [
      "Start with the highest quality source material for best results",
      "Use lossless formats (PNG) when quality is the top priority",
      "Preview results at 100% zoom before downloading",
      "For print use, ensure your source is at least 300 DPI",
      "Use the highest quality setting unless file size is a concern",
      "Compare results side-by-side with the original to verify quality",
    ],
    faqsTemplate: (n) => [
      { question: `Is the quality comparable to paid tools?`, answer: `Yes. Our ${n} uses the same algorithms found in professional software. Many users cannot tell the difference between our output and paid alternatives.` },
      { question: `Will there be any quality loss?`, answer: `Our tool is optimized to minimize quality loss. For most operations, the output is visually identical to the input quality level.` },
      { question: `What's the maximum resolution supported?`, answer: `We support images up to 20MP and files up to 20MB. This covers most professional use cases.` },
      { question: `Can I use the output commercially?`, answer: `Yes! All output from our tools is yours to use for any purpose, including commercial projects.` },
    ],
  },
  {
    suffix: "for-students",
    variant: "Students",
    titleTemplate: (n) => `${n} for Students – Free Online Tool`,
    metaTitleTemplate: (n) => `${n} for Students – Free, No Login | ToolsFlow`,
    metaDescTemplate: (n) => `Free ${n} for students. Perfect for assignments, projects, and applications. No login, no cost. Works on any device.`,
    h1Template: (n) => `${n} for Students – Free & Easy to Use`,
    quickAnswerTemplate: (n) => `Students can use our ${n} completely free — no sign-up, no payment, no hidden fees. It's perfect for school assignments, college applications, exam forms, and academic projects.`,
    contentTemplate: (n) => `Students face unique challenges: tight deadlines, limited budgets, and strict formatting requirements. Our ${n} addresses all three. It's completely free, incredibly fast, and designed for the exact use cases students encounter daily.\n\nWhether you're preparing a college application that requires a photo under 50KB, formatting a research paper, or creating a presentation, this tool handles it all. The simple interface means you don't need technical expertise — just upload, adjust, and download.\n\nMany students work from smartphones or shared computers. Our tool requires no installation, no account creation, and no downloads. Open it in any browser and start working immediately. Your files are processed locally, so there's no privacy concern when using shared or library computers.\n\nCommon student use cases include: resizing photos for exam registration, compressing images for online applications, converting documents between formats, and creating QR codes for project presentations. Each of these tasks takes just seconds with our optimized tool.\n\nWe understand the academic environment. That's why we've made everything as straightforward as possible. No ads interrupt your workflow, no upsells pressure you to pay, and no limitations slow you down during crunch time. Focus on your work — we'll handle the technical stuff.`,
    proTipsTemplate: (n) => [
      "Bookmark the tool for quick access during assignment deadlines",
      "Check your institution's specific requirements before processing",
      "Use the tool on library computers without installing anything",
      "Process files one at a time for the most consistent results",
      "Save your results immediately — the tool doesn't store history",
      "Share the tool link with classmates who need the same solution",
    ],
    faqsTemplate: (n) => [
      { question: `Is this really free for students?`, answer: `Yes, 100% free for everyone including students. No student ID, no registration, no payment required.` },
      { question: `Can I use it for exam registration?`, answer: `Absolutely. Many students use our tools to prepare photos and documents that meet exam portal requirements.` },
      { question: `Does it work on school computers?`, answer: `Yes. It runs in any web browser and doesn't require installation or admin permissions.` },
      { question: `Is my data safe on shared computers?`, answer: `Yes. Everything is processed in your browser and nothing is stored on any server. Close the tab and all data is gone.` },
    ],
  },
  {
    suffix: "batch-process",
    variant: "Batch Process",
    titleTemplate: (n) => `${n} – Batch Process Multiple Files`,
    metaTitleTemplate: (n) => `${n} Batch Processing – Free Online | ToolsFlow`,
    metaDescTemplate: (n) => `Process multiple files at once with our free ${n}. Batch processing saves time. No login required, works in browser.`,
    h1Template: (n) => `${n} Batch Processing – Handle Multiple Files`,
    quickAnswerTemplate: (n) => `Our ${n} supports processing multiple files efficiently. Upload your files one after another and process them in sequence — perfect for bulk operations that would otherwise take hours manually.`,
    contentTemplate: (n) => `When you have dozens or hundreds of files to process, doing them one by one is impractical. Our ${n} is optimized for sequential batch workflows, allowing you to process multiple files quickly and efficiently.\n\nThe batch workflow is simple: process one file, download the result, then immediately process the next. The tool maintains your settings between operations, so you don't need to reconfigure anything. This streamlined approach lets you handle large volumes of files in minutes rather than hours.\n\nFor power users handling regular batch operations, we recommend these workflow optimizations: organize your source files in a single folder, use consistent naming conventions, and process in order of priority. The tool's fast processing speed means most files complete in under 3 seconds each.\n\nCommon batch scenarios include: processing event photos for a website, preparing multiple documents for an application, converting a set of screenshots, or generating QR codes for a product catalog. Whatever your batch need, the tool handles it efficiently.\n\nPerformance remains consistent regardless of how many files you process in a session. Each operation is independent, ensuring the 50th file processes just as quickly as the first. Memory is automatically managed, so you won't experience slowdowns during extended batch sessions.\n\nPro tip: For very large batches (100+ files), process in groups of 20-30 to maintain optimal browser performance. Save your results periodically to avoid losing progress.`,
    proTipsTemplate: (n) => [
      "Keep all source files in one folder for easy sequential access",
      "Maintain consistent settings between files for uniform results",
      "Process in batches of 20-30 files for optimal performance",
      "Save results immediately after each processing",
      "Use keyboard shortcuts for faster navigation between files",
      "Check the first result carefully before processing the entire batch",
    ],
    faqsTemplate: (n) => [
      { question: `How many files can I process in one session?`, answer: `There's no hard limit. You can process as many files as you need. For best performance, we recommend batches of 20-30 files at a time.` },
      { question: `Will quality be consistent across batch files?`, answer: `Yes. The tool applies identical settings to each file, ensuring consistent results across your entire batch.` },
      { question: `Is batch processing free?`, answer: `Yes, completely free with no limits on the number of files you process.` },
      { question: `Can I automate the batch process?`, answer: `Currently, files need to be processed individually through the interface. Each operation takes just seconds.` },
    ],
  },
  {
    suffix: "professional-use",
    variant: "Professional",
    titleTemplate: (n) => `${n} for Professionals – Free Online`,
    metaTitleTemplate: (n) => `${n} for Professional Use – Free Tool | ToolsFlow`,
    metaDescTemplate: (n) => `Professional-grade ${n} for designers, developers, and creators. High-quality output, fast processing. Free, no login required.`,
    h1Template: (n) => `${n} for Professional Use – Enterprise Quality`,
    quickAnswerTemplate: (n) => `Professionals trust our ${n} for daily workflows because it delivers enterprise-quality results with zero cost and zero friction. No subscriptions, no watermarks, no compromises.`,
    contentTemplate: (n) => `Professional workflows demand reliability, speed, and quality. Our ${n} delivers on all three fronts, which is why it's trusted by designers, developers, marketers, and content creators worldwide.\n\nThe tool integrates seamlessly into professional workflows. Whether you're a graphic designer preparing assets for a client, a developer optimizing images for a web application, a marketer creating social media content, or a photographer processing deliverables, the output meets professional standards every time.\n\nKey advantages for professionals: consistent results across sessions, no quality degradation, fast processing even for large files, and complete privacy for client work. Your files never leave your device, making this tool compliant with most NDA and confidentiality requirements.\n\nProfessional features include: precise control over output parameters, support for industry-standard formats, high-resolution output, and no watermarks or branding on results. Everything you create is 100% yours to use commercially.\n\nCompared to paid alternatives like Adobe Creative Cloud or other subscription software, our tool offers comparable results for common operations at zero cost. This makes it ideal for freelancers managing budgets, startups reducing overhead, and professionals who need quick access to tools without enterprise software licenses.\n\nMany agencies and studios use ToolsFlow as a supplementary tool for quick tasks that don't warrant opening heavy desktop applications. The browser-based nature means it's available on any machine — perfect for client meetings, remote work, or when you're away from your primary workstation.`,
    proTipsTemplate: (n) => [
      "Set up browser bookmarks for quick access during client work",
      "Use high-quality source files for the best professional output",
      "Verify output meets client specifications before delivery",
      "Process confidential client files with confidence — nothing is uploaded",
      "Compare output with desktop software results to build confidence",
      "Use the tool as a quick-access supplement to your main software suite",
    ],
    faqsTemplate: (n) => [
      { question: `Is the output quality sufficient for professional work?`, answer: `Yes. Our tool uses professional-grade algorithms that deliver results comparable to paid software for common operations.` },
      { question: `Can I use this for client work?`, answer: `Absolutely. All output is watermark-free and yours to use commercially. Files are processed locally for complete confidentiality.` },
      { question: `Is this GDPR/privacy compliant?`, answer: `Yes. No files are uploaded to servers. All processing happens in your browser, making it inherently privacy-compliant.` },
      { question: `Why should I use this instead of paid software?`, answer: `For quick, common operations, our tool saves time and money. It's instantly accessible, requires no installation, and delivers comparable results.` },
    ],
  },
];

function generateChildPages(): Record<string, ChildSeoPage> {
  const pages: Record<string, ChildSeoPage> = {};

  for (const tool of tools) {
    const toolVariantSlugs = variants.map((v) => `${tool.slug}-${v.suffix}`);

    for (let vi = 0; vi < variants.length; vi++) {
      const v = variants[vi];
      const slug = `${tool.slug}-${v.suffix}`;

      const relatedChildPages = toolVariantSlugs
        .filter((s) => s !== slug)
        .slice(0, 3)
        .map((s) => {
          const parts = s.split("-");
          const varSuffix = parts.slice(-2).join("-").replace("for-", "For ").replace("-", " ");
          return { name: `${tool.name} ${varSuffix}`, path: `/seo/${s}` };
        });

      // Add cross-tool links
      const otherTools = tools.filter((t) => t.slug !== tool.slug).slice(0, 2);
      const relatedTools = [
        { name: tool.name, path: tool.path },
        ...otherTools.map((t) => ({ name: t.name, path: t.path })),
      ];

      pages[slug] = {
        slug,
        parentSlug: tool.slug,
        parentName: tool.name,
        parentPath: tool.path,
        variant: v.variant,
        title: v.titleTemplate(tool.name),
        metaTitle: v.metaTitleTemplate(tool.name),
        metaDescription: v.metaDescTemplate(tool.name),
        h1: v.h1Template(tool.name),
        quickAnswer: v.quickAnswerTemplate(tool.name),
        content: v.contentTemplate(tool.name),
        proTips: v.proTipsTemplate(tool.name),
        faqs: v.faqsTemplate(tool.name),
        relatedChildPages,
        relatedTools,
      };
    }
  }

  return pages;
}

export const childSeoPages = generateChildPages();
export const childSeoPagesList = Object.values(childSeoPages);
