import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Layout } from "@/components/Layout";
import Home from "./pages/Home";
import WordCounter from "./pages/tools/WordCounter";
import PasswordGenerator from "./pages/tools/PasswordGenerator";
import QRGenerator from "./pages/tools/QRGenerator";
import ColorPicker from "./pages/tools/ColorPicker";
import ImageCompressor from "./pages/tools/ImageCompressor";
import ImageResizer from "./pages/tools/ImageResizer";
import TextToSpeech from "./pages/tools/TextToSpeech";
import URLShortener from "./pages/tools/URLShortener";
import JPGtoPDF from "./pages/tools/JPGtoPDF";
import PDFtoJPG from "./pages/tools/PDFtoJPG";
import BackgroundRemover from "./pages/tools/BackgroundRemover";
import NotFound from "./pages/NotFound";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import Disclaimer from "./pages/Disclaimer";
import DMCA from "./pages/DMCA";
import AboutUs from "./pages/AboutUs";
import ContactUs from "./pages/ContactUs";
import Guides from "./pages/Guides";
import GuideArticle from "./pages/guides/GuideArticle";
import CompareTools from "./pages/CompareTools";
import CompareArticle from "./pages/compare/CompareArticle";
// SEO Landing Pages
import CompressImageTo20KB from "./pages/seo/CompressImageTo20KB";
import CompressImageTo50KB from "./pages/seo/CompressImageTo50KB";
import PassportSizePhotoMakerIndia from "./pages/seo/PassportSizePhotoMakerIndia";
import SignatureResizeOnline from "./pages/seo/SignatureResizeOnline";
import ConvertJpgToPdfUnder100KB from "./pages/seo/ConvertJpgToPdfUnder100KB";
import ImageCompressorForOnlineForms from "./pages/seo/ImageCompressorForOnlineForms";
import ResizeImageForWhatsAppDP from "./pages/seo/ResizeImageForWhatsAppDP";
import ConvertPngToJpgOnline from "./pages/seo/ConvertPngToJpgOnline";
import ReduceImageSizeWithoutLosingQuality from "./pages/seo/ReduceImageSizeWithoutLosingQuality";
import FreeQRCodeGenerator from "./pages/seo/FreeQRCodeGenerator";
import { useEffect } from "react";

const queryClient = new QueryClient();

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
          </Layout>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
