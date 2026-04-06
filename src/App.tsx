import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { lazy, Suspense, useEffect, type ComponentType } from "react";
import { Loader2 } from "lucide-react";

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
const JPGtoPDF = lazyWithRetry(() => import("./pages/tools/JPGtoPDF"), "JPGtoPDF");
const PDFtoJPG = lazyWithRetry(() => import("./pages/tools/PDFtoJPG"), "PDFtoJPG");
const BackgroundRemover = lazyWithRetry(() => import("./pages/tools/BackgroundRemover"), "BackgroundRemover");
const AIImageEnhancer = lazyWithRetry(() => import("./pages/tools/AIImageEnhancer"), "AIImageEnhancer");
const CaptionGenerator = lazyWithRetry(() => import("./pages/tools/CaptionGenerator"), "CaptionGenerator");
const JSONFormatter = lazyWithRetry(() => import("./pages/tools/JSONFormatter"), "JSONFormatter");
const Base64Tool = lazyWithRetry(() => import("./pages/tools/Base64Tool"), "Base64Tool");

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

// Lazy load SEO pages
const ChildSeoPage = lazyWithRetry(() => import("./pages/seo/ChildSeoPage"), "ChildSeoPage");
const CompressImageTo20KB = lazyWithRetry(() => import("./pages/seo/CompressImageTo20KB"), "CompressImageTo20KB");
const CompressImageTo50KB = lazyWithRetry(() => import("./pages/seo/CompressImageTo50KB"), "CompressImageTo50KB");
const PassportSizePhotoMakerIndia = lazyWithRetry(() => import("./pages/seo/PassportSizePhotoMakerIndia"), "PassportSizePhotoMakerIndia");
const SignatureResizeOnline = lazyWithRetry(() => import("./pages/seo/SignatureResizeOnline"), "SignatureResizeOnline");
const ConvertJpgToPdfUnder100KB = lazyWithRetry(() => import("./pages/seo/ConvertJpgToPdfUnder100KB"), "ConvertJpgToPdfUnder100KB");
const ImageCompressorForOnlineForms = lazyWithRetry(() => import("./pages/seo/ImageCompressorForOnlineForms"), "ImageCompressorForOnlineForms");
const ResizeImageForWhatsAppDP = lazyWithRetry(() => import("./pages/seo/ResizeImageForWhatsAppDP"), "ResizeImageForWhatsAppDP");
const ConvertPngToJpgOnline = lazyWithRetry(() => import("./pages/seo/ConvertPngToJpgOnline"), "ConvertPngToJpgOnline");
const ReduceImageSizeWithoutLosingQuality = lazyWithRetry(() => import("./pages/seo/ReduceImageSizeWithoutLosingQuality"), "ReduceImageSizeWithoutLosingQuality");
const FreeQRCodeGenerator = lazyWithRetry(() => import("./pages/seo/FreeQRCodeGenerator"), "FreeQRCodeGenerator");

const queryClient = new QueryClient();

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[40vh]">
    <Loader2 className="h-8 w-8 text-primary animate-spin" />
  </div>
);

const App = () => {
  useEffect(() => {
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (prefersDark) {
      document.documentElement.classList.add("dark");
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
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
                <Route path="/background-remover" element={<BackgroundRemover />} />
                <Route path="/ai-image-enhancer" element={<AIImageEnhancer />} />
                <Route path="/caption-generator" element={<CaptionGenerator />} />
                <Route path="/json-formatter" element={<JSONFormatter />} />
                <Route path="/base64-tool" element={<Base64Tool />} />
                {/* SEO Landing Pages */}
                <Route path="/compress-image-to-20kb" element={<CompressImageTo20KB />} />
                <Route path="/compress-image-to-50kb" element={<CompressImageTo50KB />} />
                <Route path="/passport-size-photo-maker-india" element={<PassportSizePhotoMakerIndia />} />
                <Route path="/signature-resize-online" element={<SignatureResizeOnline />} />
                <Route path="/convert-jpg-to-pdf-under-100kb" element={<ConvertJpgToPdfUnder100KB />} />
                <Route path="/image-compressor-for-online-forms" element={<ImageCompressorForOnlineForms />} />
                <Route path="/resize-image-for-whatsapp-dp" element={<ResizeImageForWhatsAppDP />} />
                <Route path="/convert-png-to-jpg-online" element={<ConvertPngToJpgOnline />} />
                <Route path="/reduce-image-size-without-losing-quality" element={<ReduceImageSizeWithoutLosingQuality />} />
                <Route path="/free-qr-code-generator" element={<FreeQRCodeGenerator />} />
                {/* Child SEO Pages */}
                <Route path="/seo/:slug" element={<ChildSeoPage />} />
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
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </Layout>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
