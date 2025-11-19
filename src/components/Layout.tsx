import { useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";

interface LayoutProps {
  children: React.ReactNode;
}

const tools = [
  { name: "PDF to JPG", path: "/pdf-to-jpg" },
  { name: "JPG to PDF", path: "/jpg-to-pdf" },
  { name: "Image Compressor", path: "/image-compressor" },
  { name: "Image Resizer", path: "/image-resizer" },
  { name: "Background Remover", path: "/background-remover" },
  { name: "Text to Speech", path: "/text-to-speech" },
  { name: "Word Counter", path: "/word-counter" },
  { name: "QR Code Generator", path: "/qr-generator" },
  { name: "URL Shortener", path: "/url-shortener" },
  { name: "Password Generator", path: "/password-generator" },
  { name: "Color Picker", path: "/color-picker" },
];

export const Layout = ({ children }: LayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const location = useLocation();

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark");
  };

  return (
    <div className="min-h-screen flex flex-col w-full">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center px-4">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden mr-2"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          
          <NavLink to="/" className="flex items-center space-x-2 font-bold text-xl">
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              All-in-One Tools Website
            </span>
          </NavLink>

          <div className="flex-1" />

          <Button variant="ghost" size="icon" onClick={toggleDarkMode}>
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      <div className="flex-1 flex w-full">
        {/* Sidebar */}
        <aside
          className={`
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
            md:translate-x-0 fixed md:sticky top-16 left-0 z-40 w-64 h-[calc(100vh-4rem)]
            bg-sidebar border-r transition-transform duration-300 overflow-y-auto
          `}
        >
          <nav className="p-4 space-y-2">
            <NavLink
              to="/"
              className="flex items-center px-3 py-2 rounded-lg text-sm transition-colors hover:bg-sidebar-accent"
              activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
              onClick={() => setSidebarOpen(false)}
            >
              Home
            </NavLink>
            
            <div className="pt-4">
              <p className="px-3 text-xs font-semibold text-muted-foreground mb-2">TOOLS</p>
              {tools.map((tool) => (
                <NavLink
                  key={tool.path}
                  to={tool.path}
                  className="flex items-center px-3 py-2 rounded-lg text-sm transition-colors hover:bg-sidebar-accent"
                  activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                  onClick={() => setSidebarOpen(false)}
                >
                  {tool.name}
                </NavLink>
              ))}
            </div>
          </nav>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 w-full">
          <div className="container max-w-6xl mx-auto p-4 md:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
