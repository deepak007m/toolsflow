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
import Auth from "./pages/Auth";
import { useEffect } from "react";

const queryClient = new QueryClient();

const App = () => {
  useEffect(() => {
    // Auto-detect dark mode preference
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
              <Route path="/auth" element={<Auth />} />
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
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
