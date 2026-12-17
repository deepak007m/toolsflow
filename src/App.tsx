import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { track } from "@/lib/analytics";
import { Layout } from "@/components/Layout";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { lazy, Suspense, type ComponentType } from "react";

import { LegacyRedirect } from "@/components/LegacyRedirect";
import { ScrollToTop } from "@/components/ScrollToTop";
import { HeadCleanup } from "@/components/HeadCleanup";
import { PwaUpdatePrompt } from "@/components/PwaUpdatePrompt";
import { InstallAppBanner } from "@/components/InstallApp";
import { textUtilityRoutes } from "@/data/utilityRoutes";
import { targetPresetIndex } from "@/data/targetPresetIndex";

const lazyWithRetry = <T extends ComponentType<unknown>>(
  importer: () => Promise<{ default: T }>,
  cacheKey: string,
) =>
  lazy(async () => {
    const retryKey = `lazy-retry:${cacheKey}`;

    try {
      const module = await importer();
      sessionStorage.removeItem(retryKey);
      return module;
    } catch (error) {
      const alreadyRetried = sessionStorage.getItem(retryKey) === "true";

      if (!alreadyRetried) {
        sessionStorage.setItem(retryKey, "true");
        window.location.reload();
        return new Promise<{ default: T }>(() => {});
      }

      sessionStorage.removeItem(retryKey);
      throw error;
    }
  });

// Eager load only the homepage
import Home from "./pages/Home";

// Lazy load all tool pages
const WordCounter = lazyWithRetry(() => import("./pages/tools/WordCounter"), "WordCounter");
const PasswordGenerator = lazyWithRetry(() => import("./pages/tools/PasswordGenerator"), "PasswordGenerator");
const QRGenerator = lazyWithRetry(() => import("./pages/tools/QRGenerator"), "QRGenerator");
const ColorPicker = lazyWithRetry(() => import("./pages/tools/ColorPicker"), "ColorPicker");
const ImageCompressor = lazyWithRetry(() => import("./pages/tools/ImageCompressor"), "ImageCompressor");
const ImageResizer = lazyWithRetry(() => import("./pages/tools/ImageResizer"), "ImageResizer");
const TextToSpeech = lazyWithRetry(() => import("./pages/tools/TextToSpeech"), "TextToSpeech");
const URLShortener = lazyWithRetry(() => import("./pages/tools/URLShortener"), "URLShortener");
const ShortRedirect = lazyWithRetry(() => import("./pages/ShortRedirect"), "ShortRedirect");
const JPGtoPDF = lazyWithRetry(() => import("./pages/tools/JPGtoPDF"), "JPGtoPDF");
const PDFtoJPG = lazyWithRetry(() => import("./pages/tools/PDFtoJPG"), "PDFtoJPG");
const PDFCompressor = lazyWithRetry(() => import("./pages/tools/PDFCompressor"), "PDFCompressor");
const BackgroundRemover = lazyWithRetry(() => import("./pages/tools/BackgroundRemover"), "BackgroundRemover");
const AIImageEnhancer = lazyWithRetry(() => import("./pages/tools/AIImageEnhancer"), "AIImageEnhancer");
const HeicToJpg = lazyWithRetry(() => import("./pages/tools/HeicToJpg"), "HeicToJpg");
const ExifRemover = lazyWithRetry(() => import("./pages/tools/ExifRemover"), "ExifRemover");
const CaptionGenerator = lazyWithRetry(() => import("./pages/tools/CaptionGenerator"), "CaptionGenerator");
const JSONFormatter = lazyWithRetry(() => import("./pages/tools/JSONFormatter"), "JSONFormatter");
const Base64Tool = lazyWithRetry(() => import("./pages/tools/Base64Tool"), "Base64Tool");
const UtilityToolPage = lazyWithRetry(() => import("./pages/tools/UtilityToolPage"), "UtilityToolPage");
const PassportHub = lazyWithRetry(() => import("./pages/passport/PassportHub"), "PassportHub");
const PassportCountry = lazyWithRetry(() => import("./pages/passport/PassportCountry"), "PassportCountry");

// Lazy load content pages
const NotFound = lazyWithRetry(() => import("./pages/NotFound"), "NotFound");
const PrivacyPolicy = lazyWithRetry(() => import("./pages/PrivacyPolicy"), "PrivacyPolicy");
const TermsOfService = lazyWithRetry(() => import("./pages/TermsOfService"), "TermsOfService");
const Disclaimer = lazyWithRetry(() => import("./pages/Disclaimer"), "Disclaimer");
const DMCA = lazyWithRetry(() => import("./pages/DMCA"), "DMCA");
const AboutUs = lazyWithRetry(() => import("./pages/AboutUs"), "AboutUs");
const ContactUs = lazyWithRetry(() => import("./pages/ContactUs"), "ContactUs");
const Guides = lazyWithRetry(() => import("./pages/Guides"), "Guides");
const GuideArticle = lazyWithRetry(() => import("./pages/guides/GuideArticle"), "GuideArticle");
const CompareTools = lazyWithRetry(() => import("./pages/CompareTools"), "CompareTools");
const CompareArticle = lazyWithRetry(() => import("./pages/compare/CompareArticle"), "CompareArticle");
const SupportUs = lazyWithRetry(() => import("./pages/SupportUs"), "SupportUs");
const Settings = lazyWithRetry(() => import("./pages/Settings"), "Settings");

// Lazy load SEO pages
const PassportSizePhotoMakerIndia = lazyWithRetry(() => import("./pages/seo/PassportSizePhotoMakerIndia"), "PassportSizePhotoMakerIndia");
const SignatureResizeOnline = lazyWithRetry(() => import("./pages/seo/SignatureResizeOnline"), "SignatureResizeOnline");
const ConvertJpgToPdfUnder100KB = lazyWithRetry(() => import("./pages/seo/ConvertJpgToPdfUnder100KB"), "ConvertJpgToPdfUnder100KB");
const ImageCompressorForOnlineForms = lazyWithRetry(() => import("./pages/seo/ImageCompressorForOnlineForms"), "ImageCompressorForOnlineForms");
const ResizeImageForWhatsAppDP = lazyWithRetry(() => import("./pages/seo/ResizeImageForWhatsAppDP"), "ResizeImageForWhatsAppDP");
const ConvertPngToJpgOnline = lazyWithRetry(() => import("./pages/seo/ConvertPngToJpgOnline"), "ConvertPngToJpgOnline");
const ReduceImageSizeWithoutLosingQuality = lazyWithRetry(() => import("./pages/seo/ReduceImageSizeWithoutLosingQuality"), "ReduceImageSizeWithoutLosingQuality");
const FreeQRCodeGenerator = lazyWithRetry(() => import("./pages/seo/FreeQRCodeGenerator"), "FreeQRCodeGenerator");
const TargetPresetPage = lazyWithRetry(() => import("./pages/seo/TargetPresetPage"), "TargetPresetPage");

const Toaster = lazy(() => import("@/components/ui/toaster").then((m) => ({ default: m.Toaster })));
const Sonner = lazy(() => import("@/components/ui/sonner").then((m) => ({ default: m.Toaster })));

const PageLoader = () => (
  <div aria-busy="true" aria-label="Loading" className="mx-auto w-full max-w-3xl animate-pulse space-y-4 py-10">
    <div className="h-4 w-32 rounded-full bg-muted" />
    <div className="h-10 w-3/4 rounded-[12px] bg-muted" />
    <div className="h-5 w-1/2 rounded-full bg-muted" />
    <div className="h-64 rounded-[14px] border border-border bg-card" />
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="h-24 rounded-[14px] border border-border bg-card" />
      <div className="h-24 rounded-[14px] border border-border bg-card" />
    </div>
  </div>
);

const TOOL_SLUGS = new Set<string>([
  "word-counter", "password-generator", "qr-generator", "color-picker",
  "image-compressor", "image-resizer", "text-to-speech", "url-shortener",
  "jpg-to-pdf", "pdf-to-jpg", "pdf-compressor", "background-remover",
  "ai-image-enhancer", "heic-to-jpg", "exif-remover", "caption-generator",
  "json-formatter", "base64-tool",
  ...textUtilityRoutes.map((r) => r.slug),
  ...targetPresetIndex.map((r) => r.slug),
]);

const PageviewTracker = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    track("pageview");
    const slug = pathname.replace(/^\//, "").split("/")[0];
    if (slug && TOOL_SLUGS.has(slug)) track("tool_used", { tool: slug });
  }, [pathname]);
  return null;
};

const App = () => {

  return (
    <LanguageProvider>
      <TooltipProvider>
        <Suspense fallback={null}><Toaster /><Sonner /></Suspense>
        <BrowserRouter>
          <PageviewTracker />
          <HeadCleanup />
          <PwaUpdatePrompt />
          <InstallAppBanner />
          <ScrollToTop />
          <Layout>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<Home />} />
                {/* Tools */}
                <Route path="/word-counter" element={<WordCounter />} />
                <Route path="/password-generator" element={<PasswordGenerator />} />
                <Route path="/qr-generator" element={<QRGenerator />} />
                <Route path="/color-picker" element={<ColorPicker />} />
                <Route path="/image-compressor" element={<ImageCompressor />} />
                <Route path="/image-resizer" element={<ImageResizer />} />
                <Route path="/text-to-speech" element={<TextToSpeech />} />
                <Route path="/url-shortener" element={<URLShortener />} />
                <Route path="/jpg-to-pdf" element={<JPGtoPDF />} />
                <Route path="/pdf-to-jpg" element={<PDFtoJPG />} />
                <Route path="/pdf-compressor" element={<PDFCompressor />} />
                <Route path="/background-remover" element={<BackgroundRemover />} />
                <Route path="/ai-image-enhancer" element={<AIImageEnhancer />} />
                <Route path="/heic-to-jpg" element={<HeicToJpg />} />
                <Route path="/exif-remover" element={<ExifRemover />} />
                <Route path="/caption-generator" element={<CaptionGenerator />} />
                <Route path="/json-formatter" element={<JSONFormatter />} />
                <Route path="/base64-tool" element={<Base64Tool />} />
                {textUtilityRoutes.map((tool) => (
                  <Route key={tool.slug} path={tool.path} element={<UtilityToolPage slug={tool.slug} />} />
                ))}
                {/* Passport / visa photo wedge */}
                <Route path="/passport-photo" element={<PassportHub />} />
                <Route path="/passport-photo/:slug" element={<PassportCountry />} />
                {/* Target-size preset landing pages (real working tools) */}
                {targetPresetIndex.map((preset) => (
                  <Route key={preset.slug} path={preset.path} element={<TargetPresetPage />} />
                ))}
                {/* SEO Landing Pages */}
                <Route path="/passport-size-photo-maker-india" element={<PassportSizePhotoMakerIndia />} />
                <Route path="/signature-resize-online" element={<SignatureResizeOnline />} />
                <Route path="/convert-jpg-to-pdf-under-100kb" element={<ConvertJpgToPdfUnder100KB />} />
                <Route path="/image-compressor-for-online-forms" element={<ImageCompressorForOnlineForms />} />
                <Route path="/resize-image-for-whatsapp-dp" element={<ResizeImageForWhatsAppDP />} />
                <Route path="/convert-png-to-jpg-online" element={<ConvertPngToJpgOnline />} />
                <Route path="/reduce-image-size-without-losing-quality" element={<ReduceImageSizeWithoutLosingQuality />} />
                <Route path="/free-qr-code-generator" element={<FreeQRCodeGenerator />} />
                {/* Retired thin-content URLs redirect to their functional parent tool. */}
                <Route path="/seo/:slug" element={<LegacyRedirect type="child-seo" />} />
                {/* Content */}
                <Route path="/guides" element={<Guides />} />
                <Route path="/guides/:slug" element={<GuideArticle />} />
                <Route path="/compare" element={<CompareTools />} />
                <Route path="/compare/:slug" element={<CompareArticle />} />
                {/* Legal & Info */}
                <Route path="/privacy-policy" element={<PrivacyPolicy />} />
                <Route path="/terms-of-service" element={<TermsOfService />} />
                <Route path="/disclaimer" element={<Disclaimer />} />
                <Route path="/dmca" element={<DMCA />} />
                <Route path="/about-us" element={<AboutUs />} />
                <Route path="/contact-us" element={<ContactUs />} />
                <Route path="/support-us" element={<SupportUs />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/s/:code" element={<ShortRedirect />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </Layout>
        </BrowserRouter>
      </TooltipProvider>
    </LanguageProvider>
  );
};

export default App;
