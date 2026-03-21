import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { lazy, Suspense, useEffect } from "react";
import { Loader2 } from "lucide-react";

// Eager load only the homepage
import Home from "./pages/Home";

// Lazy load all tool pages
const WordCounter = lazy(() => import("./pages/tools/WordCounter"));
const PasswordGenerator = lazy(() => import("./pages/tools/PasswordGenerator"));
const QRGenerator = lazy(() => import("./pages/tools/QRGenerator"));
const ColorPicker = lazy(() => import("./pages/tools/ColorPicker"));
const ImageCompressor = lazy(() => import("./pages/tools/ImageCompressor"));
const ImageResizer = lazy(() => import("./pages/tools/ImageResizer"));
const TextToSpeech = lazy(() => import("./pages/tools/TextToSpeech"));
const URLShortener = lazy(() => import("./pages/tools/URLShortener"));
const JPGtoPDF = lazy(() => import("./pages/tools/JPGtoPDF"));
const PDFtoJPG = lazy(() => import("./pages/tools/PDFtoJPG"));
const BackgroundRemover = lazy(() => import("./pages/tools/BackgroundRemover"));

// Lazy load content pages
const NotFound = lazy(() => import("./pages/NotFound"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const Disclaimer = lazy(() => import("./pages/Disclaimer"));
const DMCA = lazy(() => import("./pages/DMCA"));
const AboutUs = lazy(() => import("./pages/AboutUs"));
const ContactUs = lazy(() => import("./pages/ContactUs"));
const Guides = lazy(() => import("./pages/Guides"));
const GuideArticle = lazy(() => import("./pages/guides/GuideArticle"));
const CompareTools = lazy(() => import("./pages/CompareTools"));
const CompareArticle = lazy(() => import("./pages/compare/CompareArticle"));

// Lazy load SEO pages
const CompressImageTo20KB = lazy(() => import("./pages/seo/CompressImageTo20KB"));
const CompressImageTo50KB = lazy(() => import("./pages/seo/CompressImageTo50KB"));
const PassportSizePhotoMakerIndia = lazy(() => import("./pages/seo/PassportSizePhotoMakerIndia"));
const SignatureResizeOnline = lazy(() => import("./pages/seo/SignatureResizeOnline"));
const ConvertJpgToPdfUnder100KB = lazy(() => import("./pages/seo/ConvertJpgToPdfUnder100KB"));
const ImageCompressorForOnlineForms = lazy(() => import("./pages/seo/ImageCompressorForOnlineForms"));
const ResizeImageForWhatsAppDP = lazy(() => import("./pages/seo/ResizeImageForWhatsAppDP"));
const ConvertPngToJpgOnline = lazy(() => import("./pages/seo/ConvertPngToJpgOnline"));
const ReduceImageSizeWithoutLosingQuality = lazy(() => import("./pages/seo/ReduceImageSizeWithoutLosingQuality"));
const FreeQRCodeGenerator = lazy(() => import("./pages/seo/FreeQRCodeGenerator"));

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
