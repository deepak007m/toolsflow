import { useState, useEffect } from "react";
import { Menu, Moon, Sun, X, Search, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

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
  const [darkMode, setDarkMode] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [user, setUser] = useState<any>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Check auth state
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle("dark");
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast.success("Signed out successfully");
    navigate("/");
  };

  const filteredTools = tools.filter((tool) =>
    tool.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col w-full">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur-xl supports-[backdrop-filter]:bg-background/80 shadow-card">
        <div className="container flex h-16 items-center gap-4 px-4">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden mr-2 transition-transform hover:scale-105"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          
          <NavLink to="/" className="flex items-center space-x-2 font-bold text-xl">
            <span className="bg-gradient-primary bg-clip-text text-transparent">
              All-in-One Tools
            </span>
          </NavLink>

          {/* Search Bar - Hidden on mobile */}
          <div className="hidden md:flex flex-1 max-w-md">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search tools..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 bg-muted/50 border-border/50 transition-all focus:shadow-glow"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleDarkMode} className="transition-transform hover:scale-105">
              {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="transition-transform hover:scale-105">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={handleSignOut}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button
                variant="default"
                size="sm"
                onClick={() => navigate("/auth")}
                className="transition-all hover:shadow-glow"
              >
                Sign In
              </Button>
            )}
          </div>
        </div>

        {/* Mobile Search */}
        <div className="md:hidden px-4 pb-3">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search tools..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 bg-muted/50 border-border/50"
            />
          </div>
        </div>
      </header>

      <div className="flex-1 flex w-full">
        {/* Sidebar */}
        <aside
          className={`
            ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
            md:translate-x-0 fixed md:sticky top-16 left-0 z-40 w-64 h-[calc(100vh-4rem)]
            bg-sidebar border-r border-border/50 transition-transform duration-300 overflow-y-auto
            shadow-card
          `}
        >
          <nav className="p-4 space-y-2">
            <NavLink
              to="/"
              className="flex items-center px-3 py-2 rounded-lg text-sm transition-all hover:bg-sidebar-accent hover:shadow-card"
              activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-glow"
              onClick={() => setSidebarOpen(false)}
            >
              Home
            </NavLink>
            
            <div className="pt-4">
              <p className="px-3 text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Tools</p>
              {(searchQuery ? filteredTools : tools).map((tool) => (
                <NavLink
                  key={tool.path}
                  to={tool.path}
                  className="flex items-center px-3 py-2 rounded-lg text-sm transition-all hover:bg-sidebar-accent hover:shadow-card"
                  activeClassName="bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-glow"
                  onClick={() => setSidebarOpen(false)}
                >
                  {tool.name}
                </NavLink>
              ))}
              {searchQuery && filteredTools.length === 0 && (
                <p className="px-3 py-2 text-sm text-muted-foreground">No tools found</p>
              )}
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
        <main className="flex-1 w-full animate-fade-in">
          <div className="container max-w-6xl mx-auto p-4 md:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
