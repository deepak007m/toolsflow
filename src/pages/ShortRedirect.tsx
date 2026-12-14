import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet";

interface ShortURL { id: string; original: string; short: string; created: string; clicks: number; }

/**
 * /s/:code — resolves short links created by the URL Shortener tool.
 * Entries live in this browser's localStorage only (no hosted redirect
 * service), so a code resolves only on the device/browser that created
 * it. Unknown codes get an honest explanation instead of a dead 404.
 */
const ShortRedirect = () => {
  const { code } = useParams();
  const [state, setState] = useState<"checking" | "missing">("checking");

  useEffect(() => {
    let target: string | null = null;
    try {
      const saved = JSON.parse(localStorage.getItem("shortUrls") || "[]") as ShortURL[];
      const hit = Array.isArray(saved)
        ? saved.find((u) => u && typeof u.short === "string" && u.short.endsWith(`/s/${code}`))
        : undefined;
      if (hit && typeof hit.original === "string") {
        const parsed = new URL(hit.original);
        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
          target = hit.original;
          const updated = saved.map((u) => (u.id === hit.id ? { ...u, clicks: (u.clicks || 0) + 1 } : u));
          localStorage.setItem("shortUrls", JSON.stringify(updated));
        }
      }
    } catch { /* fall through to missing */ }
    if (target) window.location.replace(target);
    else setState("missing");
  }, [code]);

  return (
    <div className="max-w-xl mx-auto space-y-4 py-16 text-center">
      <Helmet>
        <title>Short link | ToolsFlow</title>
        <meta name="robots" content="noindex" />
      </Helmet>
      {state === "checking" ? (
        <p className="text-muted-foreground">Opening your link…</p>
      ) : (
        <>
          <h1 className="text-2xl font-bold">This short link isn't saved in this browser</h1>
          <p className="text-muted-foreground">
            ToolsFlow short links are stored only in the browser that created them — there is no
            hosted redirect service, so this code can't resolve on another device or browser.
            Open it on the device where you created it, or create a new one below.
          </p>
          <p>
            <Link to="/url-shortener" className="font-semibold text-primary underline">
              Open the URL Shortener
            </Link>
          </p>
        </>
      )}
    </div>
  );
};

export default ShortRedirect;
