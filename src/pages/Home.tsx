import { FileImage, FileText, Image, Scissors, Volume2, Type, QrCode, Link2, Lock, Palette, Trash2 } from "lucide-react";
import { ToolCard } from "@/components/ToolCard";

const tools = [
  {
    title: "PDF to JPG",
    description: "Convert PDF pages to high-quality JPG images",
    icon: FileImage,
    path: "/pdf-to-jpg",
    gradient: "bg-gradient-to-br from-primary to-primary/80",
  },
  {
    title: "JPG to PDF",
    description: "Convert multiple JPG images into a single PDF",
    icon: FileText,
    path: "/jpg-to-pdf",
    gradient: "bg-gradient-to-br from-secondary to-secondary/80",
  },
  {
    title: "Image Compressor",
    description: "Reduce image file size without losing quality",
    icon: Image,
    path: "/image-compressor",
    gradient: "bg-gradient-to-br from-primary to-primary/80",
  },
  {
    title: "Image Resizer",
    description: "Resize images to specific dimensions",
    icon: Scissors,
    path: "/image-resizer",
    gradient: "bg-gradient-to-br from-secondary to-secondary/80",
  },
  {
    title: "Background Remover",
    description: "Remove background from images automatically",
    icon: Trash2,
    path: "/background-remover",
    gradient: "bg-gradient-to-br from-primary to-primary/80",
  },
  {
    title: "Text to Speech",
    description: "Convert text to natural-sounding speech",
    icon: Volume2,
    path: "/text-to-speech",
    gradient: "bg-gradient-to-br from-secondary to-secondary/80",
  },
  {
    title: "Word Counter",
    description: "Count words, characters, and sentences",
    icon: Type,
    path: "/word-counter",
    gradient: "bg-gradient-to-br from-primary to-primary/80",
  },
  {
    title: "QR Code Generator",
    description: "Create QR codes for URLs, text, and more",
    icon: QrCode,
    path: "/qr-generator",
    gradient: "bg-gradient-to-br from-secondary to-secondary/80",
  },
  {
    title: "URL Shortener",
    description: "Create short, shareable links",
    icon: Link2,
    path: "/url-shortener",
    gradient: "bg-gradient-to-br from-primary to-primary/80",
  },
  {
    title: "Password Generator",
    description: "Generate secure random passwords",
    icon: Lock,
    path: "/password-generator",
    gradient: "bg-gradient-to-br from-secondary to-secondary/80",
  },
  {
    title: "Color Picker",
    description: "Pick and convert colors between formats",
    icon: Palette,
    path: "/color-picker",
    gradient: "bg-gradient-to-br from-primary to-primary/80",
  },
];

const Home = () => {
  return (
    <div className="space-y-8 animate-in">
      <div className="text-center space-y-3">
        <h1 className="text-4xl md:text-5xl font-bold">
          Free Online Tools
        </h1>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Professional-grade tools, completely free. No sign-up, no watermarks, no limits.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map((tool) => (
          <ToolCard
            key={tool.path}
            title={tool.title}
            description={tool.description}
            icon={tool.icon}
            path={tool.path}
            gradient={tool.gradient}
          />
        ))}
      </div>

      <div className="mt-12 p-6 bg-muted/50 rounded-lg text-center">
        <p className="text-sm text-muted-foreground">
          All tools work directly in your browser. Your files never leave your device.
        </p>
      </div>
    </div>
  );
};

export default Home;
