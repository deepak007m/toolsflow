import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { applyTheme, readStoredTheme } from "./hooks/use-theme";

// Apply the persisted theme before the first paint to avoid a flash of the wrong theme.
applyTheme(readStoredTheme());

createRoot(document.getElementById("root")!).render(<App />);
