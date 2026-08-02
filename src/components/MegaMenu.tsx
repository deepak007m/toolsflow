import { Link } from "react-router-dom";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { registryTools, toolCategories } from "@/data/toolRegistry";
import { useFavorites } from "@/hooks/use-favorites";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export const MegaMenu = () => {
  const { isFavorite, toggleFavorite } = useFavorites();

  return (
    <NavigationMenu className="hidden lg:flex">
      <NavigationMenuList>
        {toolCategories.map((category) => {
          const tools = registryTools.filter((tool) => tool.category === category.id);
          if (tools.length === 0) return null;

          return (
            <NavigationMenuItem key={category.id}>
              <NavigationMenuTrigger className="bg-transparent">{category.label}</NavigationMenuTrigger>
              <NavigationMenuContent>
                <div className="w-[600px] bg-popover text-popover-foreground p-4">
                  <p className="px-2 pb-3 text-xs uppercase tracking-wider text-muted-foreground">
                    {category.description}
                  </p>
                  <ul className="grid grid-cols-2 gap-1">
                    {tools.map((tool) => (
                      <li key={tool.slug}>
                        <div className="group flex items-start gap-2 rounded-lg p-2 transition-colors hover:bg-accent hover:text-accent-foreground">
                          <NavigationMenuLink asChild>
                            <Link to={tool.path} className="flex flex-1 items-start gap-3">
                              <tool.icon className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground group-hover:text-foreground" />
                              <span className="min-w-0">
                                <span className="block text-sm font-medium leading-tight">{tool.name}</span>
                                <span className="block text-xs text-muted-foreground line-clamp-2">
                                  {tool.blurb}
                                </span>
                              </span>
                            </Link>
                          </NavigationMenuLink>
                          <button
                            type="button"
                            aria-label={
                              isFavorite(tool.slug)
                                ? `Remove ${tool.name} from favorites`
                                : `Add ${tool.name} to favorites`
                            }
                            aria-pressed={isFavorite(tool.slug)}
                            onClick={() => toggleFavorite(tool.slug)}
                            className="rounded-md p-1 text-muted-foreground transition-colors hover:text-secondary"
                          >
                            <Star
                              className={cn("h-4 w-4", isFavorite(tool.slug) && "fill-current text-secondary")}
                            />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </NavigationMenuContent>
            </NavigationMenuItem>
          );
        })}

        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link
              to="/guides"
              className="inline-flex h-10 items-center rounded-md px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Guides
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link
              to="/compare"
              className="inline-flex h-10 items-center rounded-md px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              Compare
            </Link>
          </NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
};
