import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { applyThemePref, readThemePref } from "./hooks/use-theme";
import { applyReducedMotion, readReducedMotion } from "./lib/localData";

// Apply the persisted theme before the first paint to avoid a flash of the wrong theme.
applyThemePref(readThemePref());
applyReducedMotion(readReducedMotion());

createRoot(document.getElementById("root")!).render(<App />);
