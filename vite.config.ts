import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import { execSync } from "child_process";

function sitemapPlugin(): Plugin {
  return {
    name: "generate-sitemap",
    closeBundle() {
      try {
        execSync("npx tsx scripts/generate-sitemap.ts", { stdio: "inherit" });
      } catch (e) {
        console.error("Sitemap generation failed:", e);
        throw e;
      }
    },
  };
}

function prerenderPlugin(): Plugin {
  return {
    name: "prerender-routes",
    apply: "build",
    closeBundle() {
      try {
        execSync("npx tsx scripts/prerender.ts", { stdio: "inherit" });
      } catch (e) {
        console.error("Prerender failed:", e);
        throw e;
      }
    },
  };
}


// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), mode === "development" && componentTagger(), sitemapPlugin(), prerenderPlugin()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
        },
      },
    },
  },
}));
