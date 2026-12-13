import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { registryTools, toolCategories, contentRoutes } from "@/data/toolRegistry";
import { targetPresetIndex } from "@/data/targetPresetIndex";
import { Target } from "lucide-react";
import { useFavorites } from "@/hooks/use-favorites";
import { Star } from "lucide-react";

const contentLabels: Record<string, string> = {
  "/guides": "Guides",
  "/compare": "Compare Tools",
  "/about-us": "About Us",
  "/contact-us": "Contact Us",
  "/support-us": "Support Us",
};

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const CommandPalette = ({ open, onOpenChange }: CommandPaletteProps) => {
  const navigate = useNavigate();
  const { favorites } = useFavorites();

  const go = (path: string) => {
    onOpenChange(false);
    navigate(path);
  };

  const favoriteTools = registryTools.filter((t) => favorites.includes(t.slug));

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Search tools and pages..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        {favoriteTools.length > 0 && (
          <CommandGroup heading="Favorites">
            {favoriteTools.map((tool) => (
              <CommandItem
                key={`fav-${tool.slug}`}
                value={`favorite ${tool.name}`}
                onSelect={() => go(tool.path)}
              >
                <Star className="mr-2 h-4 w-4 fill-current text-secondary" />
                {tool.name}
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {toolCategories.map((category) => {
          const tools = registryTools.filter((t) => t.category === category.id);
          if (tools.length === 0) return null;
          return (
            <CommandGroup key={category.id} heading={category.label}>
              {tools.map((tool) => (
                <CommandItem
                  key={tool.slug}
                  value={`${tool.name} ${tool.blurb} ${(tool.keywords ?? []).join(" ")}`}
                  onSelect={() => go(tool.path)}
                >
                  <tool.icon className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span>{tool.name}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          );
        })}

        <CommandGroup heading="Compress to a size">
          {targetPresetIndex.map((preset) => (
            <CommandItem
              key={preset.slug}
              value={`${preset.name} under ${preset.label} ${preset.keywords.join(" ")}`}
              onSelect={() => go(preset.path)}
            >
              <Target className="mr-2 h-4 w-4 text-muted-foreground" />
              <span>{preset.name}</span>
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandGroup heading="Pages">
          {contentRoutes.map((path) => (
            <CommandItem key={path} value={contentLabels[path] ?? path} onSelect={() => go(path)}>
              {contentLabels[path] ?? path}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
};

/** Registers the Cmd+K / Ctrl+K shortcut and returns palette open state. */
export const useCommandPalette = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return { open, setOpen };
};
